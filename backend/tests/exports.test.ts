import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "@/db";
import { toCsvRow } from "@/lib/csv";
import { exportQueue } from "@/queue";
import { ExportService } from "@/services/export";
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
  await prisma.organisation.update({ where: { id: organisationId }, data: { timezone: "Asia/Kolkata" } });
  const person = async (role: "ADMIN" | "BROKER" | "DECLARANT") => {
    const user = await createUser(organisationId, role);
    return { id: user.id, token: (await api.login(user.email)).accessToken };
  };
  const base = {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
  };
  const broker = await person("BROKER");

  const received = (await createDeclaration(base)).id;
  const waiting = (await createDeclaration({ ...base, status: "IN_REVIEW" })).id;
  const cleared = (await createDeclaration({ ...base, status: "CLEARED" })).id;
  await prisma.reviewAssignment.create({
    data: { organisationId, declarationId: waiting, userId: broker.id, round: 1 },
  });

  return {
    organisationId, received, waiting, cleared, broker, importerId: base.importerId,
    admin: (await api.login(admin.email)).accessToken,
    admin2: await person("ADMIN"),
    declarant: await person("DECLARANT"),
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

after(async () => {
  await exportQueue().obliterate({ force: true });
  await api.stop();
});

const start = async (token: string, filters: object = {}) => {
  const res = await api.call("POST", "exports/create", { token, body: filters });
  assert.equal(res.status, 201, res.text);
  return res.json.data.id as number;
};

const download = (id: number, token: string) => api.call("GET", `exports/file/${id}`, { token });

// Enough for files whose cells have no line breaks
const parse = (text: string) =>
  text
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split("\r\n")
    .map((line) => line.slice(1, -1).split('","').map((cell) => cell.replace(/""/g, '"')));

const exportIds = async (token: string, filters: object = {}) => {
  const id = await start(token, filters);
  await ExportService.build(id);
  const res = await download(id, token);
  assert.equal(res.status, 200, res.text);
  return parse(res.text).slice(1).map(([declaration]) => Number(declaration));
};

test("an export is built by the worker, and then its owner can download it", async () => {
  const id = await start(own.declarant.token);
  assert.ok(await exportQueue().getJob(`export-${id}`), "it is queued");
  assert.equal((await download(id, own.declarant.token)).status, 409);

  await ExportService.build(id, 2); // more than one batch
  const { data } = (await api.call("GET", "exports/list", { token: own.declarant.token })).json;
  assert.equal(data[0].status, "DONE");
  assert.equal(data[0].rowCount, 3);
  assert.equal(data[0].fileKey, undefined);

  const res = await download(id, own.declarant.token);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-disposition") ?? "", /^attachment; filename="declarations-.*\.csv"$/);
  assert.match(res.headers.get("content-type") ?? "", /^text\/csv/);
  assert.deepEqual([...res.bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf], "Excel needs the byte order mark");

  const [titles, ...rows] = parse(res.text);
  const { received, waiting, cleared } = own;
  assert.deepEqual(rows.map(([declaration]) => Number(declaration)), [cleared, waiting, received]);
  const value = (title: string) => rows[0][titles.indexOf(title)];
  assert.equal(value("State"), "Cleared");
  assert.equal(value("Total value"), "1000.00");
  assert.equal(value("Gross weight (kg)"), "100.000");
  assert.equal(value("Arrival date"), "2026-12-07");
  assert.equal(value("Deadline (Asia/Kolkata)"), "2026-12-04 20:30");
  assert.equal(value("Country of origin"), "China");

  assert.doesNotMatch(res.text, new RegExp(TAX_NUMBER));
  assert.ok(!titles.some((title) => /tax/i.test(title)));

  // A repeated job changes nothing
  const before = await prisma.export.findUniqueOrThrow({ where: { id } });
  await ExportService.build(id);
  assert.deepEqual(await prisma.export.findUniqueOrThrow({ where: { id } }), before);
});

test("filters and roles decide what is in the file", async () => {
  const { received, waiting, cleared, broker, admin, importerId } = own;
  assert.deepEqual(await exportIds(admin), [cleared, waiting, received]);
  assert.deepEqual(await exportIds(admin, { status: "CLEARED", importerId }), [cleared]);
  assert.deepEqual(await exportIds(admin, { brokerId: broker.id }), [waiting]);
  assert.deepEqual(await exportIds(admin, { arrivalFrom: "2026-12-07", arrivalTo: "2026-12-07" }), [
    cleared, waiting, received,
  ]);
  assert.deepEqual(await exportIds(admin, { arrivalFrom: "2026-12-08" }), []);

  // A Broker only gets what is waiting for them, or what they decided
  assert.deepEqual(await exportIds(broker.token), [waiting]);
  assert.deepEqual(await exportIds(broker.token, { status: "CLEARED" }), []);
  // Another organisation's importer finds nothing
  assert.deepEqual(await exportIds(admin, { importerId: other.importerId }), []);
});

test("nobody else can see or download an export", async () => {
  const id = await start(own.admin);
  await ExportService.build(id);
  assert.equal((await download(id, own.admin)).status, 200);

  for (const token of [own.admin2.token, own.declarant.token, own.broker.token, other.admin]) {
    assert.equal((await download(id, token)).status, 404);
    const { data } = (await api.call("GET", "exports/list", { token })).json;
    assert.ok(!data.some((item: { id: number }) => item.id === id));
  }
  assert.equal((await api.call("GET", `exports/file/${id}`)).status, 401);
});

test("someone whose role changed gets neither the old file nor an unfinished one", async () => {
  const user = await createUser(own.organisationId, "ADMIN");
  const { accessToken } = await api.login(user.email);
  const finished = await start(accessToken);
  await ExportService.build(finished);
  const unfinished = await start(accessToken);

  await prisma.user.update({ where: { id: user.id }, data: { role: "BROKER" } });
  await ExportService.build(unfinished);
  assert.equal((await prisma.export.findUniqueOrThrow({ where: { id: unfinished } })).status, "FAILED");
  assert.equal((await download(finished, accessToken)).status, 404);
});

test("wrong filters and too many exports at once are refused", async () => {
  const { token } = own.admin2;
  for (const body of [{ status: "LOST" }, { organisationId: 1 }, { sortKey: "id" }]) {
    assert.equal((await api.call("POST", "exports/create", { token, body })).status, 422);
  }
  for (let count = 0; count < 3; count += 1) await start(token);
  assert.equal((await api.call("POST", "exports/create", { token, body: {} })).status, 409);
});

test("text that a spreadsheet would run as a formula is made harmless", async () => {
  const cells = ['=HYPERLINK("http://x")', "+1", "-1", "@SUM(A1)", "\t=1", "\r=1", "  =1", "＝1", 'a","=1', "Zoë €", null];
  assert.equal(
    toCsvRow(cells),
    `"'=HYPERLINK(""http://x"")","'+1","'-1","'@SUM(A1)","'\t=1","'\r=1","'  =1","'＝1","a"",""=1","Zoë €",""\r\n`,
  );

  const { organisationId, importerId, received, admin } = other;
  await prisma.importer.update({ where: { id: importerId }, data: { name: "=cmd|'/c calc'!A1" } });
  await prisma.declaration.update({
    where: { id: received, organisationId },
    data: { exporterName: "@evil", externalReference: "+31", invoiceNumber: "Größe-1" },
  });
  const id = await start(admin, { status: "RECEIVED" });
  await ExportService.build(id);
  const [titles, row] = parse((await download(id, admin)).text);
  const value = (title: string) => row[titles.indexOf(title)];
  assert.equal(value("Importer"), "'=cmd|'/c calc'!A1");
  assert.equal(value("Exporter"), "'@evil");
  assert.equal(value("External reference"), "'+31");
  assert.equal(value("Invoice number"), "Größe-1");
});
