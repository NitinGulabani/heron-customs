import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "@/db";
import { hashToken } from "@/lib/generator";
import { createOrganisation, createUser, startApi } from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const token = async (email: string) => (await api.login(email)).accessToken;
  return {
    organisationId: organisation.id,
    adminId: admin.id,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisation.id, "DECLARANT")).email),
    broker: await token((await createUser(organisation.id, "BROKER")).email),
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

const create = (token: string, body: object) => api.call("POST", "api-keys/create", { token, body });

test("a key is shown once, and only its hash is saved", async () => {
  const res = await create(own.admin, { name: " Forwarder ", access: "READ_ONLY" });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.headers.get("cache-control"), "no-store");

  const { id, key, prefix, name } = res.json.data;
  assert.equal(name, "Forwarder");
  assert.match(key, /^hrn_[\w-]{43}$/);
  assert.ok(key.startsWith(prefix));
  assert.ok(!("keyHash" in res.json.data));

  const saved = await prisma.apiKey.findUniqueOrThrow({ where: { id } });
  assert.equal(saved.keyHash, hashToken(key));
  assert.equal(saved.organisationId, own.organisationId);
  assert.ok(!JSON.stringify(saved).includes(key));

  const list = await api.call("GET", "api-keys/list", { token: own.admin });
  assert.equal(list.json.data.length, 1);
  assert.ok(!list.text.includes(key));
  assert.ok(!list.text.includes(saved.keyHash));
});

test("creating and revoking are in the audit log, without the key", async () => {
  const { id, key } = (await create(own.admin, { name: "Audited", access: "READ_WRITE" })).json.data;
  const revoke = () => api.call("POST", `api-keys/revoke/${id}`, { token: own.admin });

  const first = await revoke();
  assert.equal(first.status, 200, first.text);
  assert.ok(first.json.data.revokedAt);
  // A second click changes nothing
  assert.equal((await revoke()).json.data.revokedAt, first.json.data.revokedAt);

  const audit = await prisma.auditLog.findMany({
    where: { entityType: "API_KEY", entityId: id },
    orderBy: { id: "asc" },
  });
  assert.deepEqual(audit.map(({ action }) => action), ["created", "revoked"]);
  assert.ok(audit.every(({ userId }) => userId === own.adminId));
  assert.ok(!JSON.stringify(audit).includes(key));
  assert.ok(!JSON.stringify(audit).includes(hashToken(key)));
});

test("only Admins manage keys, and only those of their organisation", async () => {
  const { id } = (await create(own.admin, { name: "Private", access: "READ_ONLY" })).json.data;

  for (const token of [own.declarant, own.broker]) {
    assert.equal((await create(token, { name: "Mine", access: "READ_WRITE" })).status, 403);
    assert.equal((await api.call("GET", "api-keys/list", { token })).status, 403);
    assert.equal((await api.call("POST", `api-keys/revoke/${id}`, { token })).status, 403);
  }

  assert.deepEqual((await api.call("GET", "api-keys/list", { token: other.admin })).json.data, []);
  assert.equal((await api.call("POST", `api-keys/revoke/${id}`, { token: other.admin })).status, 404);
  const saved = await prisma.apiKey.findUniqueOrThrow({ where: { id } });
  assert.equal(saved.revokedAt, null);
});

test("wrong values are refused", async () => {
  for (const body of [
    { name: "", access: "READ_ONLY" },
    { name: "Key" },
    { name: "Key", access: "ADMIN" },
    { name: "Key", access: "READ_ONLY", organisationId: other.organisationId },
  ]) {
    assert.equal((await create(own.admin, body)).status, 422, JSON.stringify(body));
  }
});
