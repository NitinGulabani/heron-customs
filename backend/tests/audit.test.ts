import assert from "node:assert/strict";
import { after, before, test } from "node:test";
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
  const declarant = await createUser(organisationId, "DECLARANT");
  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    adminId: admin.id,
    admin: await token(admin.email),
    declarantId: declarant.id,
    declarant: await token(declarant.email),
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

type Entry = {
  id: number;
  entityType: string;
  entityId: number;
  entityName: string | null;
  declarationId: number | null;
  action: string;
  changes: Record<string, [unknown, unknown]>;
  createdAt: string;
  user: { id: number; name: string } | null;
  apiKey: { id: number; name: string } | null;
};

const history = async (query: Record<string, string | number> = {}, token = own.admin) => {
  const search = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]));
  const res = await api.call("GET", `audit/list?${search}`, { token });
  assert.equal(res.status, 200, res.text);
  const { entries, references, nextCursor } = res.json.data;
  return { entries: entries as Entry[], references, nextCursor: nextCursor as string | null, text: res.text };
};

const call = async (method: string, path: string, token: string, body: object) => {
  const res = await api.call(method, path, { token, body });
  assert.ok(res.status < 300, res.text);
  return res.json.data;
};

test("changes of a declaration and its lines show who, what and when", async () => {
  const { organisationId, importerId, portId } = own;
  const { id, version } = await createDeclaration({ organisationId, importerId, portId });
  const [line] = await prisma.goodsLine.findMany({ where: { declarationId: id } });
  const values = {
    version,
    exporterName: "New exporter",
    invoiceNumber: "T-1",
    invoiceDate: "2026-10-05",
    currency: "EUR",
    totalValue: "1000",
    grossWeightKg: "100",
    originCountry: "CN",
    category: null,
  };
  const kept = { description: "Teak table", hsCode: "940360", quantity: "1", netWeightKg: "10", confirmed: true };
  await call("PUT", `declarations/update/${id}`, own.declarant, { ...values, lines: [{ ...kept, id: line.id }] });
  await call("PUT", `declarations/update/${id}`, own.declarant, { ...values, version: version + 1, lines: [] });

  const { entries } = await history({ declarationId: id });
  assert.deepEqual(entries.map(({ entityType, action }) => [entityType, action]), [
    ["GOODS_LINE", "removed"],
    ["DECLARATION", "updated"],
    ["GOODS_LINE", "updated"],
  ]);
  const [removed, updated, changedLine] = entries;
  assert.equal(removed.entityName, "Teak table", "also when the line is gone");
  assert.deepEqual(updated.changes, { exporterName: ["Test exporter", "New exporter"] });
  assert.deepEqual(changedLine.changes, { description: ["Line 1", "Teak table"] });
  for (const { user, apiKey, createdAt } of entries) {
    assert.deepEqual(user, { id: own.declarantId, name: "Test declarant" });
    assert.equal(apiKey, null);
    assert.ok(Date.now() - new Date(createdAt).getTime() < 60_000);
  }
});

test("a change through the public API shows the name of the key", async () => {
  const { organisationId, importerId, portId } = own;
  const { id } = await createDeclaration({ organisationId, importerId, portId, status: "LODGED" });
  const key = await call("POST", "api-keys/create", own.admin, { name: "Forwarder", access: "READ_WRITE" });
  await call("POST", `v1/declarations/${id}/hold`, key.key, { reason: "Inspection" });
  await api.call("POST", `api-keys/revoke/${key.id}`, { token: own.admin });

  const [entry] = (await history({ declarationId: id })).entries;
  assert.equal(entry.action, "held");
  assert.equal(entry.user, null);
  assert.equal(entry.apiKey?.name, "Forwarder");
  assert.deepEqual((await history({ apiKeyId: key.id })).entries.map((item) => item.id), [entry.id]);

  const ofKeys = await history({ entityType: "API_KEY" });
  assert.deepEqual(ofKeys.entries.map(({ action, entityName }) => [action, entityName]), [
    ["revoked", "Forwarder"],
    ["created", "Forwarder"],
  ]);
  assert.ok(!ofKeys.text.includes(key.key));

  const { data } = (await api.call("GET", "audit/filters", { token: own.admin })).json;
  assert.deepEqual(data.apiKeys, [{ id: key.id, name: "Forwarder" }]);
  assert.equal(data.users.length, 3);
});

test("rules keep their name when they are deleted, and ids in changes get names", async () => {
  const rule = {
    name: "Big client",
    isActive: true,
    matchType: "AND",
    conditions: [{ field: "IMPORTER", operator: "EQUALS", value: own.importerId }],
    outcome: "REQUIRE_APPROVALS",
    requiredApprovals: 1,
    approverGroup: "NAMED_USERS",
    approverUserIds: [own.adminId],
    priority: "NORMAL",
  };
  const { id } = await call("POST", "approval-rules/create", own.admin, rule);
  await api.call("DELETE", `approval-rules/remove/${id}`, { token: own.admin });

  const { entries, references } = await history({ entityType: "APPROVAL_RULE" });
  assert.deepEqual(entries.map(({ action, entityName }) => [action, entityName]), [
    ["removed", "Big client"],
    ["created", "Big client"],
  ]);
  assert.deepEqual(references.importers, [{ id: own.importerId, name: "Test importer" }]);
  assert.deepEqual(references.users, [{ id: own.adminId, name: "Test admin" }]);
});

test("a tax number change is shown, but never the number", async () => {
  await call("PUT", `importers/update/${own.importerId}`, own.declarant, {
    name: "Test importer",
    country: "NL",
    taxNumber: "NEW-SECRET-9",
  });
  const { entries, text } = await history({ entityType: "IMPORTER_TAX_NUMBER" });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].entityName, "Test importer");
  assert.equal(entries[0].user?.id, own.declarantId);
  assert.doesNotMatch(text, new RegExp(`NEW-SECRET|${TAX_NUMBER}`));
});

test("a new cut-off time is in the history of every declaration whose deadline moved", async () => {
  const { organisationId, importerId, portId } = own;
  const open = await createDeclaration({ organisationId, importerId, portId });
  const lodged = await createDeclaration({
    organisationId, importerId, portId, status: "LODGED", lodgedAt: new Date("2026-12-01T00:00:00Z"),
  });
  const port = { name: "Rotterdam", timezone: "Europe/Amsterdam", cutOffTime: "17:30", isActive: true };
  await call("PUT", `ports/update/${portId}`, own.admin, port);

  const [entry, ...rest] = (await history({ declarationId: open.id })).entries;
  assert.equal(rest.length, 0);
  assert.equal(entry.action, "deadline_changed");
  assert.equal(entry.user?.id, own.adminId);
  assert.deepEqual(entry.changes, {
    deadlineAt: ["2026-12-04T15:00:00.000Z", "2026-12-04T16:30:00.000Z"],
  });
  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id: open.id } });
  assert.equal(saved.deadlineAt.toISOString(), "2026-12-04T16:30:00.000Z");
  assert.equal(saved.version, open.version + 1);
  assert.equal((await history({ declarationId: lodged.id })).entries.length, 0);
});

test("pages go from newest to oldest without gaps, also when times are equal", async () => {
  const { organisationId, declarantId: userId } = other;
  const createdAt = new Date("2026-06-15T12:00:00.000Z");
  await prisma.auditLog.createMany({
    data: Array.from({ length: 7 }, (_, index) => ({
      organisationId,
      userId,
      entityType: "IMPORTER" as const,
      entityId: other.importerId,
      action: "updated",
      createdAt: index < 5 ? createdAt : new Date("2026-06-16T12:00:00.000Z"),
    })),
  });

  const all = (await history({ userId }, other.admin)).entries.map(({ id }) => id);
  assert.equal(all.length, 7);
  const paged: number[] = [];
  let cursor: string | null = null;
  do {
    const page = await history({ userId, limit: 2, ...(cursor ? { cursor } : {}) }, other.admin);
    paged.push(...page.entries.map(({ id }) => id));
    cursor = page.nextCursor;
  } while (cursor);
  assert.deepEqual(paged, all);

  const day = await history({ from: "2026-06-15", to: "2026-06-15" }, other.admin);
  assert.equal(day.entries.length, 5);
});

test("only Admins see the history, and only of their own organisation", async () => {
  for (const path of ["audit/list", "audit/filters"]) {
    for (const token of [own.declarant, own.broker]) {
      assert.equal((await api.call("GET", path, { token })).status, 403);
    }
    assert.equal((await api.call("GET", path)).status, 401);
  }

  const ownIds = new Set((await history({ limit: 100 })).entries.map(({ id }) => id));
  const theirs = (await history({ limit: 100 }, other.admin)).entries;
  assert.ok(ownIds.size && theirs.length);
  assert.ok(theirs.every(({ id }) => !ownIds.has(id)));

  const { id } = await createDeclaration({
    organisationId: own.organisationId, importerId: own.importerId, portId: own.portId,
  });
  const foreign: Record<string, number>[] = [{ declarationId: id }, { userId: own.adminId }];
  for (const query of foreign) {
    assert.deepEqual((await history(query, other.admin)).entries, []);
  }
  const res = await api.call("GET", `audit/list?organisationId=${own.organisationId}`, { token: other.admin });
  assert.equal(res.status, 422);
});

test("wrong filters are refused", async () => {
  for (const query of ["entityType=USER", "cursor=abc", "userId=x", "from=2026-11-02&to=2026-11-01", "limit=1000"]) {
    assert.equal((await api.call("GET", `audit/list?${query}`, { token: own.admin })).status, 422, query);
  }
});
