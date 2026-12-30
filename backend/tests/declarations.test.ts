import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "@/db";
import { invoiceReadingQueue } from "@/queue";
import {
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
  TAX_NUMBER,
} from "./helper";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\nstartxref\n9\n%%EOF\n");
const MAX_SIZE = 10 * 1024 * 1024;

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const token = async (email: string) => (await api.login(email)).accessToken;
  const brokerUser = await createUser(organisation.id, "BROKER");

  return {
    organisationId: organisation.id,
    importerId: (await createImporter(organisation.id)).id,
    portId: (await createPort(organisation.id)).id,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisation.id, "DECLARANT")).email),
    broker: await token(brokerUser.email),
    brokerId: brokerUser.id,
  };
};

let own: Awaited<ReturnType<typeof setUp>>;
let other: Awaited<ReturnType<typeof setUp>>;

before(async () => {
  api = await startApi();
  own = await setUp();
  other = await setUp();
});

after(() => api.stop());

const upload = (
  org: typeof own,
  { file = PDF as Buffer | null, name = "invoice.pdf", token = org.declarant, ...fields } = {} as {
    file?: Buffer | null;
    name?: string;
    token?: string;
    importerId?: number;
    portId?: number;
    arrivalDate?: string;
  },
) => {
  const form = new FormData();
  form.set("importerId", String(fields.importerId ?? org.importerId));
  form.set("portId", String(fields.portId ?? org.portId));
  form.set("arrivalDate", fields.arrivalDate ?? "2026-12-07");
  if (file) form.set("file", new Blob([new Uint8Array(file)], { type: "application/pdf" }), name);
  return api.call("POST", "declarations/create", { token, form });
};

test("an upload creates a received declaration, a stored file, a job and an audit entry", async () => {
  const res = await upload(own, { name: "Rechnung für März.pdf" });
  assert.equal(res.status, 201, res.text);

  const { id, status, readingStatus, deadlineAt, fileName } = res.json.data;
  assert.equal(status, "RECEIVED");
  assert.equal(readingStatus, "PENDING");
  assert.equal(fileName, "Rechnung für März.pdf");
  // Arrives on a Monday, so the deadline is the Friday before
  assert.equal(deadlineAt, "2026-12-04T15:00:00.000Z");
  assert.ok(!res.text.includes(TAX_NUMBER));

  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id } });
  assert.ok(saved.fileKey.startsWith(`${own.organisationId}/`));
  assert.equal(saved.arrivalDate.toISOString(), "2026-12-07T00:00:00.000Z");

  const file = await api.call("GET", `declarations/file/${id}`, { token: own.declarant });
  assert.equal(file.status, 200);
  assert.equal(file.headers.get("content-type"), "application/pdf");
  assert.ok(file.bytes.equals(PDF));

  const job = await invoiceReadingQueue().getJob(`declaration-${id}`);
  assert.deepEqual(job?.data, { declarationId: id });

  const audit = await prisma.auditLog.findMany({ where: { declarationId: id } });
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "created");
  assert.ok(audit[0].userId);
});

test("files that are not PDFs are rejected, whatever they are called", async () => {
  const fakes = [
    Buffer.from("<html><script>alert(1)</script></html>"),
    Buffer.from("%PDF-1.4 but nothing else"),
    Buffer.concat([Buffer.from("<html>"), PDF]),
    Buffer.alloc(0),
    null,
  ];

  for (const file of fakes) {
    const res = await upload(own, { file });
    assert.equal(res.status, 422, res.text);
    assert.ok(res.json.errors.file);
  }
});

test("files over 10 MB are rejected, and exactly 10 MB is accepted", async () => {
  const sized = (size: number) => Buffer.concat([PDF, Buffer.alloc(size - PDF.length)]);

  const count = () => prisma.declaration.count({ where: { organisationId: own.organisationId } });
  const before = await count();
  assert.equal((await upload(own, { file: sized(MAX_SIZE + 1) })).status, 413);
  assert.equal(await count(), before);
  assert.equal((await upload(own, { file: sized(MAX_SIZE) })).status, 201);
});

test("another organisation's importer or port cannot be used", async () => {
  const importer = await upload(own, { importerId: other.importerId });
  assert.equal(importer.status, 404);
  assert.equal(importer.json.message, "Importer not found");

  const port = await upload(own, { portId: other.portId });
  assert.equal(port.status, 404);
  assert.equal(port.json.message, "Port not found");
});

test("another organisation's declaration and PDF give 404", async () => {
  const { id } = (await upload(other)).json.data;

  for (const token of [own.admin, own.declarant, own.broker]) {
    for (const path of [`declarations/detail/${id}`, `declarations/file/${id}`]) {
      const res = await api.call("GET", path, { token });
      assert.equal(res.status, 404);
      assert.equal(res.json.message, "Declaration not found");
    }
  }

  const list = await api.call("GET", "declarations/list?limit=100", { token: own.admin });
  assert.ok(list.json.data.every((row: { id: number }) => row.id !== id));
});

test("brokers only see declarations waiting for them or decided by them", async () => {
  const org = await setUp();
  const ids: number[] = [];
  for (let index = 0; index < 4; index += 1) {
    ids.push((await upload(org)).json.data.id);
  }
  const [unassigned, waiting, decided, someoneElses] = ids;
  const colleague = await createUser(org.organisationId, "BROKER");

  await prisma.declaration.updateMany({
    where: { id: { in: [waiting, someoneElses] } },
    data: { status: "IN_REVIEW", reviewRound: 1 },
  });
  await prisma.declaration.update({ where: { id: decided }, data: { status: "APPROVED" } });
  const review = { organisationId: org.organisationId, round: 1 };
  await prisma.reviewAssignment.createMany({
    data: [
      { ...review, declarationId: waiting, userId: org.brokerId },
      { ...review, declarationId: decided, userId: org.brokerId, decision: "APPROVED" },
      { ...review, declarationId: someoneElses, userId: colleague.id },
    ],
  });

  const list = await api.call("GET", "declarations/list", { token: org.broker });
  assert.deepEqual(
    list.json.data.map((row: { id: number }) => row.id).sort(),
    [waiting, decided].sort(),
  );

  for (const [id, status] of [
    [waiting, 200],
    [decided, 200],
    [unassigned, 404],
    [someoneElses, 404],
  ]) {
    for (const path of [`declarations/detail/${id}`, `declarations/file/${id}`]) {
      assert.equal((await api.call("GET", path, { token: org.broker })).status, status, path);
    }
  }

  assert.equal((await upload(org, { token: org.broker })).status, 403);
});

test("changing the port or lead days moves unlodged deadlines only", async () => {
  const org = await setUp();
  const unlodged = (await upload(org)).json.data.id;
  const lodged = (await upload(org)).json.data.id;
  await prisma.declaration.update({
    where: { id: lodged },
    data: { status: "LODGED", lodgedAt: new Date() },
  });

  const read = async (id: number) => {
    const { deadlineAt, version } = await prisma.declaration.findUniqueOrThrow({ where: { id } });
    return [deadlineAt.toISOString(), version];
  };
  const original = "2026-12-04T15:00:00.000Z";

  const port = { name: "Rotterdam", timezone: "Europe/Amsterdam", isActive: true };
  const portChange = await api.call("PUT", `ports/update/${org.portId}`, {
    token: org.admin,
    body: { ...port, cutOffTime: "12:00" },
  });
  assert.equal(portChange.status, 200, portChange.text);
  assert.deepEqual(await read(unlodged), ["2026-12-04T11:00:00.000Z", 2]);

  const settings = await api.call("PUT", "settings/update", {
    token: org.admin,
    body: { timezone: "UTC", baseCurrency: "EUR", lodgementLeadDays: 3 },
  });
  assert.equal(settings.status, 200, settings.text);
  assert.deepEqual(await read(unlodged), ["2026-12-02T11:00:00.000Z", 3]);
  assert.deepEqual(await read(lodged), [original, 1]);
});
