import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { ApiAccess, DeclarationStatus } from "@/generated/prisma/client";
import { openApi } from "@/config/api/public/openapi";
import { publicApi } from "@/config/api/public/endpoints";
import { prisma } from "@/db";
import { invoiceReadingQueue } from "@/queue";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  startApi,
  TAX_NUMBER,
} from "./helper";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\nstartxref\n9\n%%EOF\n");

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const adminToken = (await api.login(admin.email)).accessToken;

  const createKey = async (access: ApiAccess) => {
    const body = { name: `Partner ${access}`, access };
    const { json } = await api.call("POST", "api-keys/create", { token: adminToken, body });
    return json.data as { id: number; key: string };
  };

  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    admin,
    adminToken,
    createKey,
    write: await createKey("READ_WRITE"),
    read: await createKey("READ_ONLY"),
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

const get = (path: string, key?: string) => api.call("GET", `v1/${path}`, { token: key });
const post = (path: string, key: string, body: object) =>
  api.call("POST", `v1/${path}`, { token: key, body });

const add = ({ organisationId, importerId, portId }: Org, status: DeclarationStatus = "LODGED") =>
  createDeclaration({ organisationId, importerId, portId, status });

const upload = (org: Org, key: string, fields: Record<string, string> = {}, file = PDF) => {
  const form = new FormData();
  const values = {
    importerId: String(org.importerId),
    portId: String(org.portId),
    arrivalDate: "2026-12-07",
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  form.set("file", new Blob([new Uint8Array(file)], { type: "application/pdf" }), "invoice.pdf");
  return api.call("POST", "v1/declarations", { token: key, form });
};

const readAll = async (key: string, query: Record<string, string>) => {
  const ids: number[] = [];
  let cursor: string | null = null;
  let pages = 0;
  do {
    const res = await get(
      `declarations?${new URLSearchParams({ ...query, ...(cursor ? { cursor } : {}) })}`,
      key,
    );
    assert.equal(res.status, 200, res.text);
    ids.push(...res.json.data.map(({ id }: { id: number }) => id));
    cursor = res.json.nextCursor;
    pages += 1;
  } while (cursor && pages < 100);
  return { ids, pages };
};

test("a request without a working key is refused", async () => {
  for (const key of [undefined, "wrong", "hrn_wrong", own.adminToken, `${own.read.key}x`]) {
    for (const path of ["declarations", "declarations/1", "importers", "ports"]) {
      const res = await get(path, key);
      assert.equal(res.status, 401, `${path} ${key}`);
    }
  }
  // A key is not a session either
  const session = await api.call("GET", "declarations/list", { token: own.write.key });
  assert.equal(session.status, 401);
});

test("a revoked key is refused at once", async () => {
  const { id, key } = await own.createKey("READ_WRITE");
  assert.equal((await get("ports", key)).status, 200);

  await api.call("POST", `api-keys/revoke/${id}`, { token: own.adminToken });
  assert.equal((await get("ports", key)).status, 401);
  assert.equal((await upload(own, key)).status, 401);
});

test("a read-only key reads everything and writes nothing", async () => {
  const org = await setUp();
  const { id } = await add(org);
  const { key } = org.read;

  for (const path of ["declarations", `declarations/${id}`, "importers", "ports"]) {
    assert.equal((await get(path, key)).status, 200, path);
  }

  assert.equal((await upload(org, key)).status, 403);
  assert.equal((await post(`declarations/${id}/hold`, key, { reason: "x" })).status, 403);
  assert.equal((await post(`declarations/${id}/clearance`, key, { reference: "x" })).status, 403);

  const saved = await prisma.declaration.findMany({ where: { organisationId: org.organisationId } });
  assert.deepEqual(saved.map(({ status, version }) => [status, version]), [["LODGED", 1]]);
});

test("a key never reaches another organisation", async () => {
  const foreign = await add(other);
  const mine = await add(own);
  const { key } = own.write;

  assert.equal((await get(`declarations/${foreign.id}`, key)).status, 404);
  assert.equal((await post(`declarations/${foreign.id}/hold`, key, { reason: "x" })).status, 404);
  const clearance = await post(`declarations/${foreign.id}/clearance`, key, { reference: "x" });
  assert.equal(clearance.status, 404);
  assert.equal((await upload(own, key, { importerId: String(other.importerId) })).status, 404);
  assert.equal((await upload(own, key, { portId: String(other.portId) })).status, 404);

  const { ids } = await readAll(key, {});
  assert.ok(ids.includes(mine.id));
  assert.ok(!ids.includes(foreign.id));
  // Not even with a cursor that another organisation got
  const cursor = Buffer.from(`id:${foreign.id - 1}`).toString("base64url");
  const after = await get(`declarations?cursor=${cursor}`, key);
  assert.ok(after.json.data.every(({ id }: { id: number }) => id !== foreign.id));

  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id: foreign.id } });
  assert.deepEqual([saved.status, saved.version], ["LODGED", 1]);
});

test("importers have no tax number, and only active ports are listed", async () => {
  const importers = await get("importers", own.read.key);
  assert.deepEqual(importers.json, {
    data: [{ id: own.importerId, name: "Test importer", country: "NL" }],
    nextCursor: null,
  });
  assert.ok(!importers.text.includes(TAX_NUMBER));

  await prisma.port.create({
    data: {
      organisationId: own.organisationId,
      name: "Closed",
      timezone: "UTC",
      cutOffTime: "10:00",
      isActive: false,
    },
  });
  assert.deepEqual((await get("ports", own.read.key)).json, {
    data: [
      { id: own.portId, name: "Rotterdam", timezone: "Europe/Amsterdam", cutOffTime: "16:00" },
    ],
    nextCursor: null,
  });
});

test("an upload is read like any other, and the audit log and history show the key", async () => {
  const { id: apiKeyId, key } = own.write;
  const res = await upload(own, key, { externalReference: " ORDER-7 " });
  assert.equal(res.status, 201, res.text);

  const { id, status, externalReference, arrivalDate, deadlineAt, lines } = res.json.data;
  assert.equal(status, "RECEIVED");
  assert.equal(externalReference, "ORDER-7");
  assert.equal(arrivalDate, "2026-12-07");
  assert.equal(deadlineAt, "2026-12-04T15:00:00.000Z");
  assert.deepEqual(lines, []);
  assert.ok(!res.text.includes(TAX_NUMBER));

  const job = await invoiceReadingQueue().getJob(`declaration-${id}`);
  assert.deepEqual(job?.data, { declarationId: id });

  const audit = await prisma.auditLog.findMany({ where: { declarationId: id } });
  assert.deepEqual(
    audit.map(({ action, userId, apiKeyId }) => [action, userId, apiKeyId]),
    [["created", null, apiKeyId]],
  );
  const page = await api.call("GET", `declarations/detail/${id}`, { token: own.adminToken });
  assert.equal(page.json.data.history[0].userName, "API key Partner READ_WRITE");
  assert.equal(page.json.data.externalReference, "ORDER-7");
});

test("wrong uploads are refused", async () => {
  const { key } = own.write;
  assert.equal((await upload(own, key, {}, Buffer.from("not a pdf"))).status, 422);
  assert.equal((await upload(own, key, { arrivalDate: "soon" })).status, 422);
  assert.equal((await upload(own, key, { externalReference: "x".repeat(101) })).status, 422);
  assert.equal((await upload(own, key, { status: "CLEARED" })).status, 422);
  const large = Buffer.concat([PDF, Buffer.alloc(10 * 1024 * 1024)]);
  assert.equal((await upload(own, key, {}, large)).status, 413);
  assert.equal((await post("declarations", key, { importerId: own.importerId })).status, 422);
});

test("a hold and a clearance need no version, and are recorded with the key", async () => {
  const { id: apiKeyId, key } = own.write;
  const { id } = await add(own);

  const held = await post(`declarations/${id}/hold`, key, { reason: "Inspection" });
  assert.equal(held.status, 200, held.text);
  assert.equal(held.json.data.status, "HELD");
  assert.equal(held.json.data.holdReason, "Inspection");

  // Every Admin is emailed, and reads which key it was
  const emails = await prisma.email.findMany({ where: { declarationId: id } });
  assert.deepEqual(emails.map(({ recipient }) => recipient), [own.admin.email]);
  assert.match(emails[0].body, /recorded by API key Partner READ_WRITE/);

  const cleared = await post(`declarations/${id}/clearance`, key, { reference: "CLR-9" });
  assert.equal(cleared.json.data.status, "CLEARED", cleared.text);
  assert.equal(cleared.json.data.clearanceReference, "CLR-9");

  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id } });
  assert.equal(saved.version, 3);
  const audit = await prisma.auditLog.findMany({ where: { declarationId: id }, orderBy: { id: "asc" } });
  assert.deepEqual(
    audit.map(({ action, userId, apiKeyId }) => [action, userId, apiKeyId]),
    [["held", null, apiKeyId], ["cleared", null, apiKeyId]],
  );
});

test("a hold or clearance is only possible on Lodged or Held", async () => {
  const states: DeclarationStatus[] = [
    "RECEIVED", "IN_REVIEW", "RETURNED", "REJECTED", "APPROVED", "CLEARED",
  ];
  for (const status of states) {
    const { id } = await add(own, status);
    const hold = await post(`declarations/${id}/hold`, own.write.key, { reason: "x" });
    const clear = await post(`declarations/${id}/clearance`, own.write.key, { reference: "x" });
    assert.deepEqual([hold.status, clear.status], [409, 409], status);
  }

  const { id } = await add(own);
  assert.equal((await post(`declarations/${id}/hold`, own.write.key, { reason: " " })).status, 422);
  assert.equal((await post(`declarations/${id}/clearance`, own.write.key, {})).status, 422);
});

test("pages have no repeats or gaps, even when declarations change in between", async () => {
  const org = await setUp();
  const ids: number[] = [];
  for (let index = 0; index < 7; index += 1) ids.push((await add(org)).id);
  // The same time on all of them, so that a time alone could not separate pages
  const sameTime = new Date("2026-12-01T00:00:00.000Z");
  await prisma.declaration.updateMany({ where: { id: { in: ids } }, data: { updatedAt: sameTime } });
  const { key } = org.write;

  for (const limit of ["1", "2", "3", "7", "100"]) {
    const all = await readAll(key, { limit });
    assert.deepEqual(all.ids, ids, `limit ${limit}`);
    assert.equal(all.pages, Math.ceil(7 / Number(limit)), "no empty last page");
  }

  const first = (await get("declarations?limit=3", key)).json;
  // One that was read already, and one that was not
  for (const id of [ids[0], ids[5]]) {
    await post(`declarations/${id}/hold`, key, { reason: "Inspection" });
  }
  const added = (await add(org)).id;
  const rest = await get(`declarations?limit=100&cursor=${first.nextCursor}`, key);
  assert.deepEqual(
    [...first.data, ...rest.json.data].map(({ id }: { id: number }) => id),
    [...ids, added],
  );
});

test("the list is filtered by state and by changed since", async () => {
  const org = await setUp();
  const { key } = org.write;
  const [old, lodged, held] = [await add(org), await add(org), await add(org)].map(({ id }) => id);
  await prisma.declaration.update({
    where: { id: old },
    data: { updatedAt: new Date("2026-01-01T00:00:00.000Z") },
  });
  const beforeHold = (await prisma.declaration.findUniqueOrThrow({ where: { id: held } })).updatedAt;
  await post(`declarations/${held}/hold`, key, { reason: "Inspection" });
  const { updatedAt } = (await get(`declarations/${held}`, key)).json.data;
  assert.ok(new Date(updatedAt) > beforeHold);

  const since = "2026-06-01T00:00:00Z";
  assert.deepEqual((await readAll(key, { status: "HELD" })).ids, [held]);
  assert.deepEqual((await readAll(key, { status: "LODGED" })).ids, [old, lodged]);
  assert.deepEqual((await readAll(key, { changedSince: since })).ids, [lodged, held]);
  assert.deepEqual((await readAll(key, { changedSince: since, status: "LODGED" })).ids, [lodged]);
  assert.deepEqual((await readAll(key, { changedSince: updatedAt })).ids, [held], "included");
  assert.deepEqual(
    (await readAll(key, { changedSince: "2026-01-01T05:30:00+05:30", status: "LODGED" })).ids,
    [old, lodged],
    "a timezone is respected",
  );
  assert.deepEqual((await readAll(key, { changedSince: "2099-01-01T00:00:00Z" })).ids, []);
});

test("wrong parameters are refused", async () => {
  for (const query of [
    "status=LOST",
    "changedSince=yesterday",
    "changedSince=2026-12-01T00:00:00",
    "limit=0",
    "limit=101",
    "cursor=5",
    `cursor=${Buffer.from("id:99999999999").toString("base64url")}`,
    "organisationId=1",
    "page=2",
  ]) {
    assert.equal((await get(`declarations?${query}`, own.read.key)).status, 422, query);
  }
  assert.equal((await get("declarations/abc", own.read.key)).status, 422);
});

test("a body that cannot be read, and an unknown address, give JSON errors", async () => {
  const org = await setUp();
  const { id } = await add(org);
  const res = await api.call("POST", `v1/declarations/${id}/hold`, {
    token: org.write.key,
    text: "{not json",
  });
  assert.equal(res.status, 400);
  assert.equal(res.json.message, "The request could not be read");

  for (const path of ["", "webhooks", "middleware", "constructor", "declarations/1/lines", "openapi.json/x"]) {
    const missing = await get(path, org.read.key);
    assert.equal(missing.status, 404, path);
    assert.ok(missing.json.message);
  }
});

test("each key has its own rate limit, and gets 429 past it", async () => {
  const [busy, quiet] = [await own.createKey("READ_ONLY"), await own.createKey("READ_ONLY")];
  const limit = 120;

  const first = await get("ports", busy.key);
  assert.equal(first.headers.get("ratelimit-limit"), String(limit));
  assert.equal(first.headers.get("ratelimit-remaining"), String(limit - 1));

  // Refused requests count too, so that nobody can try for write access forever
  const statuses: number[] = [];
  for (let index = 1; index < limit; index += 1) {
    statuses.push(
      index === 1
        ? (await upload(own, busy.key)).status
        : (await get("ports", busy.key)).status,
    );
  }
  assert.equal(statuses[0], 403);
  assert.ok(statuses.slice(1).every((status) => status === 200));

  const refused = await get("ports", busy.key);
  assert.equal(refused.status, 429);
  assert.match(refused.json.message, /120 requests a minute/);
  assert.equal(refused.headers.get("ratelimit-remaining"), "0");
  const wait = Number(refused.headers.get("retry-after"));
  assert.ok(wait >= 1 && wait <= 60, `wait ${wait}`);

  assert.equal((await get("ports", quiet.key)).status, 200);
  // The minute does not start again with every request
  await prisma.$queryRaw`SELECT SLEEP(1.1)`;
  assert.ok(Number((await get("ports", busy.key)).headers.get("retry-after")) < 60);
});

type Described = { properties: Record<string, Described>; items?: Described; $ref?: string };

const resolve = (schema: Described): Described => {
  const name = schema.$ref?.split("/").pop();
  return name ? (openApi.components.schemas[name] as unknown as Described) : schema;
};

const checkFields = (schema: Described, value: Record<string, unknown>, path: string) => {
  const { properties } = resolve(schema);
  assert.deepEqual(Object.keys(value).sort(), Object.keys(properties).sort(), path);

  for (const [field, child] of Object.entries(properties)) {
    const described = resolve(child);
    const found = value[field];
    if (Array.isArray(found) && described.items) {
      assert.ok(found.length, `${path}.${field} needs an example`);
      checkFields(described.items, found[0], `${path}.${field}`);
    } else if (described.properties && found) {
      checkFields(described, found as Record<string, unknown>, `${path}.${field}`);
    }
  }
};

test("the OpenAPI description is public and matches the endpoints and answers", async () => {
  const res = await get("openapi.json");
  assert.equal(res.status, 200);
  assert.equal(res.json.openapi, "3.1.0");
  assert.match(res.json.info.description, /120 requests every 60 seconds/);

  type Operation = { operationId: string; responses: Record<string, { content?: Record<string, { schema: Described }> }> };
  const paths = res.json.paths as Record<string, Record<string, Operation>>;
  const described = Object.entries(paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, { operationId, responses }]) => [
      operationId, method, path, "403" in responses ? "api.write" : "api.read",
    ]),
  );
  const real = Object.entries(publicApi).map(([name, { method, path, permission }]) => [
    name, method, `/${path.replace(":id", "{id}")}`, permission,
  ]);
  assert.deepEqual(described.sort(), real.sort());

  const org = await setUp();
  const { id } = await add(org);
  for (const [path, url] of [
    ["/declarations", "declarations"],
    ["/declarations/{id}", `declarations/${id}`],
    ["/importers", "importers"],
    ["/ports", "ports"],
  ]) {
    const { json } = await get(url, org.read.key);
    const schema = paths[path].get.responses["200"].content?.["application/json"].schema;
    assert.ok(schema);
    checkFields(schema, json, path);
  }
});
