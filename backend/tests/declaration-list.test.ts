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
} from "./helper";

const day = (date: string) => new Date(`${date}T00:00:00.000Z`);

let api: Awaited<ReturnType<typeof startApi>>;

// Four declarations: two importers, two ports, two brokers and four arrival dates
const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const token = async (email: string) => (await api.login(email)).accessToken;
  const [broker, broker2] = [
    await createUser(organisationId, "BROKER"),
    await createUser(organisationId, "BROKER"),
  ];
  const [importerA, importerB] = [
    await createImporter(organisationId),
    await createImporter(organisationId),
  ];
  await prisma.importer.update({ where: { id: importerA.id }, data: { name: "Alder" } });
  await prisma.importer.update({ where: { id: importerB.id }, data: { name: "Birch" } });
  const portA = await createPort(organisationId);
  const portB = await prisma.port.create({
    data: { organisationId, name: "Antwerp", timezone: "Europe/Brussels", cutOffTime: "12:00" },
  });

  const add = async (values: object) => {
    const base = { organisationId, importerId: importerA.id, portId: portA.id };
    return (await createDeclaration({ ...base, ...values })).id;
  };
  const received = await add({ arrivalDate: day("2026-11-01") });
  const waiting = await add({
    arrivalDate: day("2026-11-02"),
    status: "IN_REVIEW",
    importerId: importerB.id,
  });
  const decided = await add({
    arrivalDate: day("2026-11-03"),
    status: "APPROVED",
    portId: portB.id,
  });
  const held = await add({
    arrivalDate: day("2026-11-04"),
    status: "HELD",
    importerId: importerB.id,
    portId: portB.id,
  });

  const review = { organisationId, round: 1 };
  await prisma.reviewAssignment.createMany({
    data: [
      { ...review, declarationId: waiting, userId: broker.id },
      { ...review, declarationId: waiting, userId: broker2.id },
      { ...review, declarationId: decided, userId: broker.id, decision: "APPROVED" },
      // Asked, but a colleague decided
      { ...review, declarationId: decided, userId: broker2.id },
      { ...review, declarationId: held, userId: broker2.id, decision: "APPROVED" },
    ],
  });

  return {
    received, waiting, decided, held,
    importerA, importerB, portA, portB, broker, broker2,
    admin: await token(admin.email),
    brokerToken: await token(broker.email),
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

const list = async (query: Record<string, string | number>, token = org.admin) => {
  const search = new URLSearchParams(
    Object.entries(query).map(([key, value]) => [key, String(value)]),
  );
  const res = await api.call("GET", `declarations/list?${search}`, { token });
  assert.equal(res.status, 200, res.text);
  return { ids: res.json.data.map(({ id }: { id: number }) => id) as number[], meta: res.json.meta };
};

const oldestFirst = { sortKey: "arrivalDate", sortOrder: "asc" };

test("the list is filtered by state, broker, importer, port and arrival date", async () => {
  const { received, waiting, decided, held, importerB, portB, broker, broker2 } = org;
  const cases: [Record<string, string | number>, number[]][] = [
    [{}, [received, waiting, decided, held]],
    [{ status: "HELD" }, [held]],
    [{ importerId: importerB.id }, [waiting, held]],
    [{ portId: portB.id }, [decided, held]],
    [{ brokerId: broker.id }, [waiting, decided]],
    [{ brokerId: broker2.id }, [waiting, held]],
    // Both dates are included
    [{ arrivalFrom: "2026-11-02", arrivalTo: "2026-11-03" }, [waiting, decided]],
    [{ arrivalFrom: "2026-11-04" }, [held]],
    [{ arrivalTo: "2026-11-01" }, [received]],
    [{ importerId: importerB.id, portId: portB.id, status: "HELD" }, [held]],
    [{ importerId: importerB.id, status: "RECEIVED" }, []],
  ];

  for (const [query, expected] of cases) {
    const { ids, meta } = await list({ ...query, ...oldestFirst });
    assert.deepEqual(ids, expected, JSON.stringify(query));
    assert.equal(meta.total, expected.length);
  }
});

test("the list is sorted, newest first unless asked otherwise", async () => {
  const { received, waiting, decided, held } = org;
  const newest = [received, waiting, decided, held].reverse();
  assert.deepEqual((await list({})).ids, newest);
  assert.deepEqual((await list({ sortKey: "arrivalDate" })).ids, newest);

  // Equal values are ordered by id, in the same direction
  const byImporter = await list({ sortKey: "importer", sortOrder: "asc" });
  assert.deepEqual(byImporter.ids, [received, decided, waiting, held]);
  const byPort = await list({ sortKey: "port", sortOrder: "desc" });
  assert.deepEqual(byPort.ids, [waiting, received, held, decided]);
  // In the order of the workflow, not of the alphabet
  const byState = await list({ sortKey: "status", sortOrder: "asc" });
  assert.deepEqual(byState.ids, [received, waiting, decided, held]);
});

test("pages do not overlap, and count only what matches", async () => {
  const query = { ...oldestFirst, sortKey: "importer", limit: 1 };
  const pages = [await list({ ...query, page: 1 }), await list({ ...query, page: 2 })];
  assert.deepEqual(pages.flatMap(({ ids }) => ids), [org.received, org.decided]);
  assert.deepEqual(pages[1].meta, { total: 4, page: 2, limit: 1, totalPages: 4 });

  const filtered = await list({ portId: org.portB.id, limit: 1 });
  assert.equal(filtered.meta.totalPages, 2);
});

test("filters never show a Broker, or another organisation, more than they may see", async () => {
  const { waiting, decided, held, broker2, brokerToken } = org;
  assert.deepEqual((await list(oldestFirst, brokerToken)).ids, [waiting, decided]);
  assert.deepEqual((await list({ status: "HELD" }, brokerToken)).ids, []);
  // Only what both of them may see
  assert.deepEqual((await list({ brokerId: broker2.id }, brokerToken)).ids, [waiting]);
  assert.ok(held);

  const foreign: Record<string, number>[] = [
    { importerId: other.importerA.id },
    { portId: other.portA.id },
    { brokerId: other.broker.id },
  ];
  for (const query of foreign) {
    assert.deepEqual((await list(query)).ids, []);
  }
});

test("wrong filters are refused", async () => {
  for (const query of [
    "status=LOST",
    "importerId=abc",
    "arrivalFrom=2026-13-01",
    "arrivalFrom=2026-11-02&arrivalTo=2026-11-01",
    "sortKey=fileKey",
    "sortOrder=up",
    "limit=1000",
    "organisationId=1",
  ]) {
    const res = await api.call("GET", `declarations/list?${query}`, { token: org.admin });
    assert.equal(res.status, 422, query);
  }
});

test("the filter choices are limited to what the user may see", async () => {
  const names = (rows: { name: string }[]) => rows.map(({ name }) => name);
  const all = (await api.call("GET", "declarations/filters", { token: org.admin })).json.data;
  assert.deepEqual(names(all.importers), ["Alder", "Birch"]);
  assert.deepEqual(names(all.ports), ["Antwerp", "Rotterdam"]);
  assert.deepEqual(
    all.brokers.map(({ id }: { id: number }) => id),
    [org.broker.id, org.broker2.id],
  );

  // This Broker sees nothing yet
  const fresh = await createUser(org.broker.organisationId, "BROKER");
  const { accessToken } = await api.login(fresh.email);
  const none = await api.call("GET", "declarations/filters", { token: accessToken });
  assert.deepEqual(none.json.data, { importers: [], ports: [], brokers: [] });

  const own = (await api.call("GET", "declarations/filters", { token: org.brokerToken })).json.data;
  assert.deepEqual(names(own.importers), ["Alder", "Birch"]);
  assert.deepEqual(own.brokers, []);
  assert.doesNotMatch(JSON.stringify([all, own]), /TAX|@example/);
});
