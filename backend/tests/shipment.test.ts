import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { WebSocket } from "ws";
import { prisma } from "@/db";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
  TAX_NUMBER,
} from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const token = async (email: string) => (await api.login(email)).accessToken;
  const importer = (name: string) =>
    prisma.importer.create({ data: { organisationId, name, country: "NL", taxNumber: TAX_NUMBER } });
  const port = (name: string, timezone: string, cutOffTime: string, isActive = true) =>
    prisma.port.create({ data: { organisationId, name, timezone, cutOffTime, isActive } });

  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    newImporterId: (await importer("New importer")).id,
    newPortId: (await port("New York", "America/New_York", "12:00")).id,
    closedPortId: (await port("Closed", "UTC", "12:00", false)).id,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisationId, "DECLARANT")).email),
    broker: await token((await createUser(organisationId, "BROKER")).email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
let own: Org;
let other: Org;

before(async () => {
  api = await startApi();
  own = await setUp();
  other = await setUp();
});

after(() => api.stop());

const add = (values: Partial<Parameters<typeof createDeclaration>[0]> = {}) => {
  const { organisationId, importerId, portId } = own;
  return createDeclaration({ organisationId, importerId, portId, ...values });
};

type Shipment = { importerId?: number; portId?: number; arrivalDate?: string };

// Saves the form with only the shipment changed
const move = async (id: number, shipment: Shipment, token = own.declarant, version?: number) => {
  const saved = await prisma.declaration.findUniqueOrThrow({
    where: { id },
    include: { lines: { orderBy: { position: "asc" } } },
  });
  return api.call("PUT", `declarations/update/${id}`, {
    token,
    body: {
      version: version ?? saved.version,
      shipment: {
        importerId: saved.importerId,
        portId: saved.portId,
        arrivalDate: saved.arrivalDate.toISOString().slice(0, 10),
        ...shipment,
      },
      exporterName: saved.exporterName,
      invoiceNumber: saved.invoiceNumber,
      invoiceDate: saved.invoiceDate?.toISOString().slice(0, 10) ?? null,
      currency: saved.currency,
      totalValue: saved.totalValue?.toFixed(2) ?? null,
      grossWeightKg: saved.grossWeightKg?.toFixed(3) ?? null,
      originCountry: saved.originCountry,
      category: saved.category,
      lines: saved.lines.map((line) => ({
        id: line.id,
        description: line.description,
        hsCode: line.hsCode,
        quantity: line.quantity?.toFixed(3) ?? null,
        netWeightKg: line.netWeightKg?.toFixed(3) ?? null,
        confirmed: line.confirmed,
      })),
    },
  });
};

test("a new importer, port and date are saved with a new deadline and one audit entry", async () => {
  const { id, version } = await add();
  // Monday 14 December, so the deadline is Friday the 11th at 12:00 in New York
  const shipment = { importerId: own.newImporterId, portId: own.newPortId, arrivalDate: "2026-12-14" };
  const res = await move(id, shipment);
  assert.equal(res.status, 200, res.text);

  const { data } = res.json;
  assert.deepEqual([data.importer.id, data.port.id], [own.newImporterId, own.newPortId]);
  assert.equal(data.arrivalDate, "2026-12-14T00:00:00.000Z");
  assert.equal(data.deadlineAt, "2026-12-11T17:00:00.000Z");
  assert.equal(data.version, version + 1);
  assert.equal(data.editedFields?.length ?? 0, 0, "the reader does not read these");
  assert.doesNotMatch(res.text, /taxNumber|TAX-SECRET/);

  const history = await api.call("GET", `audit/list?declarationId=${id}`, { token: own.admin });
  const { entries, references } = history.json.data;
  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].changes, {
    importerId: [own.importerId, own.newImporterId],
    portId: [own.portId, own.newPortId],
    arrivalDate: ["2026-12-07", "2026-12-14"],
    deadlineAt: ["2026-12-04T15:00:00.000Z", "2026-12-11T17:00:00.000Z"],
  });
  assert.equal(references.importers.length, 2);

  assert.equal((await move(id, {})).json.data.version, version + 1, "nothing changed");
});

test("only a new port or date moves the deadline", async () => {
  // Not what would be worked out, so a recalculation shows
  const deadlineAt = new Date("2026-12-01T00:00:00.000Z");
  const { id } = await add({ deadlineAt });
  const importer = await move(id, { importerId: own.newImporterId });
  assert.equal(importer.json.data.deadlineAt, deadlineAt.toISOString());
  const date = await move(id, { arrivalDate: "2026-12-08" });
  assert.equal(date.json.data.deadlineAt, "2026-12-07T15:00:00.000Z");
});

test("the importer and port must be ones that the organisation can use", async () => {
  const { id, version } = await add();
  const cases: [Shipment, string][] = [
    [{ importerId: other.importerId }, "shipment.importerId"],
    [{ portId: other.portId }, "shipment.portId"],
    [{ portId: own.closedPortId }, "shipment.portId"],
    [{ importerId: 999_999_999 }, "shipment.importerId"],
    [{ arrivalDate: "2026-02-31" }, "shipment.arrivalDate"],
  ];
  for (const [shipment, field] of cases) {
    const res = await move(id, shipment);
    assert.equal(res.status, 422, res.text);
    assert.ok(res.json.errors[field], res.text);
  }
  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id } });
  assert.deepEqual([saved.importerId, saved.portId, saved.version], [own.importerId, own.portId, version]);

  // One that is already on a port that was turned off can still be corrected
  const onClosed = await add({ portId: own.closedPortId });
  assert.equal((await move(onClosed.id, { arrivalDate: "2026-12-09" })).status, 200);
});

test("the roles, states and version are those of the invoice values", async () => {
  const { id } = await add();
  const shipment = { importerId: own.newImporterId };
  assert.equal((await move(id, shipment, own.broker)).status, 403);
  assert.equal((await move(id, shipment, other.admin)).status, 404);
  assert.equal((await move(id, shipment, own.declarant, 99)).status, 409);

  for (const status of ["IN_REVIEW", "REJECTED", "APPROVED", "LODGED", "HELD", "CLEARED"] as const) {
    await prisma.declaration.update({ where: { id }, data: { status } });
    assert.equal((await move(id, shipment)).status, 409, status);
  }
  await prisma.declaration.update({ where: { id }, data: { status: "RETURNED" } });
  assert.equal((await move(id, shipment, own.admin)).status, 200);
});

test("approval rules decide on the new importer", async () => {
  await prisma.approvalRule.create({
    data: {
      organisationId: own.organisationId,
      name: "New importer",
      position: 1,
      matchType: "AND",
      conditions: [{ field: "IMPORTER", operator: "EQUALS", value: own.newImporterId }],
      outcome: "REQUIRE_APPROVALS",
      requiredApprovals: 1,
      approverGroup: "ALL_BROKERS",
      priority: "URGENT",
    },
  });
  const { id } = await add();
  const submit = async (version: number) => {
    const res = await api.call("POST", `declarations/submit/${id}`, { token: own.declarant, body: { version } });
    assert.equal(res.status, 200, res.text);
    return res.json.data;
  };
  const first = await submit(1);
  assert.equal(first.ruleName, null);

  const returned = await api.call("POST", `declarations/return/${id}`, {
    token: own.broker,
    body: { version: first.version, comment: "Wrong importer" },
  });
  assert.equal(returned.status, 200, returned.text);

  const moved = await move(id, { importerId: own.newImporterId });
  const second = await submit(moved.json.data.version);
  assert.deepEqual([second.ruleName, second.priority], ["New importer", "URGENT"]);
});

test("open pages hear about it", async () => {
  const { id } = await add();
  const socket = new WebSocket(`ws://127.0.0.1:${api.port}/api/live`);
  try {
    const heard = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("no message")), 5000);
      socket.on("open", () => socket.send(JSON.stringify({ type: "auth", token: own.admin })));
      socket.on("message", async (content) => {
        const message = JSON.parse(content.toString());
        if (message.type === "ready") await move(id, { arrivalDate: "2026-12-10" });
        if (message.type !== "changed" || message.declarationId !== id) return;
        clearTimeout(timer);
        resolve();
      });
    });
    await heard;
  } finally {
    socket.terminate();
  }
});

test("moving declarations while the port gets a new cut-off time leaves no old deadline", async () => {
  const ids = await Promise.all(Array.from({ length: 8 }, async () => (await add()).id));
  const cutOff = (cutOffTime: string) =>
    api.call("PUT", `ports/update/${own.newPortId}`, {
      token: own.admin,
      body: { name: "New York", timezone: "America/New_York", cutOffTime, isActive: true },
    });

  const results = await Promise.all([
    ...ids.slice(0, 4).map((id) => move(id, { portId: own.newPortId })),
    cutOff("13:00"),
    ...ids.slice(4).map((id) => move(id, { portId: own.newPortId })),
  ]);
  // A deadline that moved in between gives 409, like any other change
  for (const { status, text } of results) assert.ok([200, 409].includes(status), text);

  const moved = await prisma.declaration.findMany({ where: { id: { in: ids }, portId: own.newPortId } });
  assert.ok(moved.length > 0);
  for (const { deadlineAt } of moved) assert.equal(deadlineAt.toISOString(), "2026-12-04T18:00:00.000Z");
});
