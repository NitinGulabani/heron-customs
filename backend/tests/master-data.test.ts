import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "@/db";
import {
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
  TAX_NUMBER,
} from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;
let organisationId: number;
let otherId: number;
let admin: string;
let declarant: string;
let broker: string;

before(async () => {
  api = await startApi();
  const own = await createOrganisation();
  organisationId = own.organisation.id;
  otherId = (await createOrganisation()).organisation.id;

  const token = async (email: string) => (await api.login(email)).accessToken;
  admin = await token(own.admin.email);
  declarant = await token((await createUser(organisationId, "DECLARANT")).email);
  broker = await token((await createUser(organisationId, "BROKER")).email);
});

after(() => api.stop());

test("only an admin ever receives a tax number", async () => {
  const body = { name: "Secret Trading", country: "nl", taxNumber: "TAX-SECRET-NEW" };
  const created = await api.call("POST", "importers/create", { token: declarant, body });
  assert.equal(created.status, 201);
  const { id } = created.json.data;

  const hidden = [
    created,
    await api.call("GET", "importers/list", { token: declarant }),
    await api.call("GET", "importers/list?search=TAX-SECRET", { token: declarant }),
    await api.call("GET", "importers/options", { token: declarant }),
    await api.call("GET", `importers/detail/${id}`, { token: declarant }),
    await api.call("PUT", `importers/update/${id}`, {
      token: declarant,
      body: { ...body, taxNumber: "TAX-SECRET-CHANGED" },
    }),
  ];

  for (const res of hidden) {
    assert.ok(res.status < 300, res.text);
    assert.doesNotMatch(res.text, /taxNumber|TAX-SECRET/);
  }
  assert.equal(hidden[2].json.meta.total, 0);

  const detail = await api.call("GET", `importers/detail/${id}`, { token: admin });
  assert.equal(detail.json.data.taxNumber, "TAX-SECRET-CHANGED");
  assert.equal((await api.call("GET", "importers/list", { token: broker })).status, 403);

  const audit = await prisma.auditLog.findMany({ where: { organisationId } });
  assert.doesNotMatch(JSON.stringify(audit), /TAX-SECRET/);
});

test("a blank tax number on edit keeps the old one, and changes are audited", async () => {
  const { id } = await createImporter(organisationId);
  const edit = (body: object) =>
    api.call("PUT", `importers/update/${id}`, { token: declarant, body });

  assert.equal((await edit({ name: "Renamed", country: "NL", taxNumber: "" })).status, 200);
  assert.equal((await edit({ name: "Renamed", country: "NL" })).status, 200);
  const kept = await prisma.importer.findUniqueOrThrow({ where: { id } });
  assert.equal(kept.taxNumber, TAX_NUMBER);
  assert.equal(kept.name, "Renamed");

  await edit({ name: "Renamed", country: "NL", taxNumber: "NEW-1" });

  const audit = await prisma.auditLog.findMany({
    where: { organisationId, entityId: id, action: "updated" },
    orderBy: { id: "asc" },
  });
  assert.deepEqual(
    audit.map(({ entityType, changes }) => [entityType, changes]),
    [
      ["IMPORTER", { name: ["Test importer", "Renamed"] }],
      ["IMPORTER_TAX_NUMBER", { taxNumber: ["[hidden]", "[hidden]"] }],
    ],
  );
});

test("another organisation's importer, port and exchange rate give 404", async () => {
  const importer = await createImporter(otherId);
  const port = await createPort(otherId);
  const rate = await prisma.exchangeRate.create({
    data: { organisationId: otherId, currency: "USD", month: "2026-10", rate: "1.5" },
  });

  const results = [
    await api.call("GET", `importers/detail/${importer.id}`, { token: admin }),
    await api.call("PUT", `importers/update/${importer.id}`, {
      token: admin,
      body: { name: "Hacked", country: "NL", taxNumber: "HACKED" },
    }),
    await api.call("GET", `ports/detail/${port.id}`, { token: admin }),
    await api.call("PUT", `ports/update/${port.id}`, {
      token: admin,
      body: { name: "Hacked", timezone: "UTC", cutOffTime: "01:00", isActive: false },
    }),
    await api.call("PUT", `exchange-rates/update/${rate.id}`, { token: admin, body: { rate: "9" } }),
    await api.call("DELETE", `exchange-rates/remove/${rate.id}`, { token: admin }),
  ];

  for (const res of results) {
    assert.equal(res.status, 404, res.text);
    assert.match(res.json.message, /^(Importer|Port|Exchange rate) not found$/);
  }

  assert.equal((await prisma.port.findUniqueOrThrow({ where: { id: port.id } })).name, "Rotterdam");
  assert.equal((await prisma.importer.findUniqueOrThrow({ where: { id: importer.id } })).name, "Test importer");
  assert.ok(await prisma.exchangeRate.findUnique({ where: { id: rate.id } }));
});

test("declarants can read ports, and only admins can change admin data", async () => {
  assert.equal((await api.call("GET", "ports/list", { token: declarant })).status, 200);

  const port = { name: "Hull", timezone: "Europe/London", cutOffTime: "15:00" };
  const settings = { timezone: "UTC", baseCurrency: "EUR", lodgementLeadDays: 2 };

  for (const token of [declarant, broker]) {
    const results = [
      await api.call("POST", "ports/create", { token, body: port }),
      await api.call("GET", "exchange-rates/list", { token }),
      await api.call("GET", "settings/detail", { token }),
      await api.call("PUT", "settings/update", { token, body: settings }),
      await api.call("GET", "users/list", { token }),
    ];
    assert.deepEqual(results.map((res) => res.status), [403, 403, 403, 403, 403]);
  }

  assert.equal((await api.call("POST", "ports/create", { token: admin, body: port })).status, 201);
  assert.equal((await api.call("POST", "ports/create", { token: admin, body: port })).status, 409);
});

test("a currency has one rate per month, kept exactly", async () => {
  const add = (body: object) => api.call("POST", "exchange-rates/create", { token: admin, body });

  const created = await add({ currency: "USD", month: "2026-10", rate: "0.86123456" });
  assert.equal(created.status, 201);
  assert.equal(created.json.data.rate, "0.86123456");
  assert.equal((await add({ currency: "USD", month: "2026-10", rate: "2" })).status, 409);
  assert.equal((await add({ currency: "USD", month: "2026-11", rate: "0.87" })).status, 201);
  assert.equal((await add({ currency: "EUR", month: "2026-10", rate: "1" })).status, 422);
  assert.equal((await add({ currency: "USD", month: "2026-12", rate: "0.00" })).status, 422);

  const changeBase = await api.call("PUT", "settings/update", {
    token: admin,
    body: { timezone: "UTC", baseCurrency: "GBP", lodgementLeadDays: 1 },
  });
  assert.equal(changeBase.status, 409);
});

test("invalid timezones, times and countries are refused", async () => {
  const results = [
    await api.call("POST", "ports/create", {
      token: admin,
      body: { name: "Nowhere", timezone: "Mars/Base", cutOffTime: "16:00" },
    }),
    await api.call("POST", "ports/create", {
      token: admin,
      body: { name: "Nowhere", timezone: "UTC", cutOffTime: "25:00" },
    }),
    await api.call("POST", "importers/create", {
      token: admin,
      body: { name: "Nowhere", country: "ZZ", taxNumber: "1" },
    }),
  ];
  assert.deepEqual(results.map((res) => res.status), [422, 422, 422]);
});
