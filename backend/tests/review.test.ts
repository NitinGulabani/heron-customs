import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { prisma } from "@/db";
import { invoiceReadingQueue, queueInvoiceReading } from "@/queue";
import { InvoiceReadingService } from "@/services/invoice-reading";
import { createImporter, createOrganisation, createPort, createUser, startApi } from "./helper";
import { textPdf } from "./pdf";

const SAMPLE = readFileSync(join(__dirname, "fixtures/sample-1.pdf"));

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const token = async (email: string) => (await api.login(email)).accessToken;
  const declarant = await createUser(organisation.id, "DECLARANT");
  return {
    importerId: (await createImporter(organisation.id)).id,
    portId: (await createPort(organisation.id)).id,
    admin: await token(admin.email),
    declarantId: declarant.id,
    declarant: await token(declarant.email),
    broker: await token((await createUser(organisation.id, "BROKER")).email),
  };
};

let org: Awaited<ReturnType<typeof setUp>>;
let other: Awaited<ReturnType<typeof setUp>>;

before(async () => {
  api = await startApi();
  org = await setUp();
  other = await setUp();
});

after(() => api.stop());

const upload = async (file: Buffer = SAMPLE) => {
  const form = new FormData();
  form.set("importerId", String(org.importerId));
  form.set("portId", String(org.portId));
  form.set("arrivalDate", "2026-12-07");
  form.set("file", new Blob([new Uint8Array(file)], { type: "application/pdf" }), "invoice.pdf");
  const res = await api.call("POST", "declarations/create", { token: org.declarant, form });
  assert.equal(res.status, 201, res.text);
  return res.json.data.id as number;
};

const detail = async (id: number) =>
  (await api.call("GET", `declarations/detail/${id}`, { token: org.declarant })).json.data;

// The same body that the review screen sends
type Line = { id?: number; description: string; hsCode: string | null; quantity: string | null; netWeightKg: string | null; confirmed: boolean };
const toBody = (declaration: Record<string, unknown> & { lines: Line[] }) => ({
  ...Object.fromEntries(
    ["version", "exporterName", "invoiceNumber", "currency", "totalValue", "grossWeightKg", "originCountry", "category"].map(
      (field) => [field, declaration[field]],
    ),
  ),
  invoiceDate: String(declaration.invoiceDate ?? "").slice(0, 10),
  lines: declaration.lines.map(({ id, description, hsCode, quantity, netWeightKg, confirmed }) => ({
    id, description, hsCode, quantity, netWeightKg, confirmed,
  })),
});

const save = (id: number, body: object, token = org.declarant) =>
  api.call("PUT", `declarations/update/${id}`, { token, body });

const readOne = async (file?: Buffer) => {
  const id = await upload(file);
  await InvoiceReadingService.read(id);
  return detail(id);
};

test("reading saves the values once, and is in the audit log", async () => {
  const declaration = await readOne();
  assert.equal(declaration.readingStatus, "DONE");
  assert.equal(declaration.totalValue, "30000");
  assert.equal(declaration.invoiceDate, "2026-11-22T00:00:00.000Z");
  assert.equal(declaration.lines.length, 2);
  assert.equal(declaration.lines[0].hsCode, "94036010");
  assert.ok(declaration.confidence.totalValue > 0.9);
  assert.ok(declaration.version > 1);

  await InvoiceReadingService.read(declaration.id);
  assert.deepEqual(await detail(declaration.id), declaration);

  const audit = await prisma.auditLog.findMany({ where: { declarationId: declaration.id, action: "invoice_read" } });
  assert.equal(audit.length, 1);
  assert.equal(audit[0].userId, null);
});

test("two workers reading the same invoice do not duplicate its lines", async () => {
  const id = await upload();
  await Promise.all([InvoiceReadingService.read(id), InvoiceReadingService.read(id)]);
  assert.equal((await detail(id)).lines.length, 2);
});

test("an unreadable invoice fails with a reason", async () => {
  const declaration = await readOne(textPdf("Minutes of the meeting"));
  assert.equal(declaration.readingStatus, "FAILED");
  assert.match(declaration.readingError, /No invoice values/);
});

test("older pending uploads are queued, and only once", async () => {
  // Left by earlier runs of the tests
  await prisma.declaration.updateMany({
    where: { readingStatus: { in: ["PENDING", "PROCESSING"] }, createdAt: { lt: new Date(Date.now() - 3_600_000) } },
    data: { readingStatus: "DONE" },
  });
  const id = await upload();
  const queue = invoiceReadingQueue();
  await (await queue.getJob(`declaration-${id}`))?.remove();

  await InvoiceReadingService.queueUnread();
  await InvoiceReadingService.queueUnread();
  await queueInvoiceReading(id);

  const jobs = await queue.getJobs(["waiting", "active", "delayed", "failed"], 0, -1);
  assert.equal(jobs.filter(({ data }) => data.declarationId === id).length, 1);
});

test("reading never overwrites what a user corrected or emptied", async () => {
  const id = await upload();
  const body = toBody(await detail(id));
  const line = { description: "My line", hsCode: "9403.60", quantity: "5", netWeightKg: "7.125", confirmed: true };
  const first = await save(id, { ...body, exporterName: "Mine", currency: "EUR", lines: [line] });
  assert.equal(first.status, 200, first.text);
  const second = await save(id, { ...toBody(first.json.data), currency: "" });
  assert.equal(second.status, 200, second.text);

  await InvoiceReadingService.read(id);
  const read = await detail(id);
  assert.equal(read.readingStatus, "DONE");
  assert.equal(read.exporterName, "Mine");
  assert.equal(read.currency, null);
  assert.equal(read.invoiceNumber, "CT-3391");
  assert.deepEqual(read.lines.map(({ description }: Line) => description), ["My line"]);
  assert.ok(!("exporterName" in read.confidence));
});

test("correcting, adding, removing and confirming lines is saved and audited", async () => {
  const opened = await readOne();
  const [first, second] = opened.lines;
  const body = toBody(opened);
  const res = await save(opened.id, {
    ...body,
    totalValue: "30000.50",
    lines: [
      { ...body.lines[0], hsCode: "9403.60.20", confirmed: true },
      { description: "Cushions", hsCode: null, quantity: null, netWeightKg: "1.5", confirmed: false },
    ],
  });
  assert.equal(res.status, 200, res.text);

  const saved = res.json.data;
  assert.equal(saved.version, opened.version + 1);
  assert.equal(saved.totalValue, "30000.5");
  assert.deepEqual(
    saved.lines.map(({ description, hsCode, confirmed }: Line) => [description, hsCode, confirmed]),
    [["Teak dining tables", "94036020", true], ["Cushions", null, false]],
  );
  assert.ok(!("totalValue" in saved.confidence) && "currency" in saved.confidence);
  assert.ok(!("hsCode" in saved.lines[0].confidence) && "quantity" in saved.lines[0].confidence);

  const audit = await prisma.auditLog.findMany({
    where: { declarationId: opened.id, userId: org.declarantId, action: { not: "created" } },
  });
  const find = (id: number) => audit.find(({ entityId, entityType }) => entityId === id && entityType === "GOODS_LINE");
  assert.deepEqual(audit.find(({ entityType }) => entityType === "DECLARATION")?.changes, {
    totalValue: ["30000.00", "30000.50"],
  });
  assert.deepEqual(find(first.id)?.changes, { hsCode: ["94036010", "94036020"], confirmed: [false, true] });
  assert.equal(find(second.id)?.action, "removed");

  const again = await save(opened.id, toBody(saved));
  assert.equal(again.json.data.version, saved.version, "saving without changes is not a change");
});

test("a save over someone else's change gives 409 and changes nothing", async () => {
  const opened = await readOne();
  const body = toBody(opened);

  const results = await Promise.all([
    save(opened.id, { ...body, exporterName: "Declarant" }),
    save(opened.id, { ...body, exporterName: "Admin" }, org.admin),
  ]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
  const winner = results.find(({ status }) => status === 200);
  const latest = await detail(opened.id);
  assert.equal(latest.exporterName, winner?.json.data.exporterName);
  assert.equal(latest.version, opened.version + 1);

  const stale = await save(opened.id, { ...body, lines: [] });
  assert.equal(stale.status, 409);
  assert.match(stale.json.message, /Someone else changed/);
  assert.equal((await detail(opened.id)).lines.length, 2);
});

test("only Declarants and Admins of the organisation can save, in Received or Returned", async () => {
  const opened = await readOne();
  const body = { ...toBody(opened), exporterName: "New name" };
  assert.equal((await save(opened.id, body, org.broker)).status, 403);
  assert.equal((await save(opened.id, body, other.admin)).status, 404);

  for (const status of ["IN_REVIEW", "REJECTED", "APPROVED", "LODGED", "HELD", "CLEARED"] as const) {
    await prisma.declaration.update({ where: { id: opened.id }, data: { status } });
    assert.equal((await save(opened.id, body)).status, 409, status);
  }
  await prisma.declaration.update({ where: { id: opened.id }, data: { status: "RETURNED" } });
  assert.equal((await save(opened.id, body, org.admin)).status, 200);
});

test("invalid values are refused, field by field", async () => {
  const opened = await readOne();
  const body = toBody(opened);
  const withLine = (change: object) => ({ ...body, lines: [{ ...body.lines[0], ...change }] });
  const foreign = (await readOne()).lines[0].id;

  const cases: [object, string][] = [
    [withLine({ hsCode: "12345" }), "lines.0.hsCode"],
    [withLine({ hsCode: "12345678901" }), "lines.0.hsCode"],
    [withLine({ hsCode: null, confirmed: true }), "lines.0.hsCode"],
    [withLine({ netWeightKg: "1.2345" }), "lines.0.netWeightKg"],
    [withLine({ id: foreign }), "lines.0.description"],
    [{ ...body, totalValue: "-1" }, "totalValue"],
    [{ ...body, invoiceDate: "2026-02-31" }, "invoiceDate"],
    [{ ...body, currency: "XXQ" }, "currency"],
  ];
  for (const [data, field] of cases) {
    const res = await save(opened.id, data);
    assert.equal(res.status, 422, field);
    assert.ok(res.json.errors[field], `${field}: ${res.text}`);
  }
  assert.deepEqual(await detail(opened.id), opened);
});
