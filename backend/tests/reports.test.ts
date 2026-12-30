import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/db";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
} from "./helper";

const REPORTS = ["lodgements", "values", "clearance", "holds"];

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async (timezone: string) => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  await prisma.organisation.update({ where: { id: organisationId }, data: { timezone } });
  const token = async (email: string) => (await api.login(email)).accessToken;
  const importerId = (await createImporter(organisationId)).id;
  const rotterdam = (await createPort(organisationId)).id;
  const antwerp = (
    await prisma.port.create({
      data: { organisationId, name: "Antwerp", timezone: "Europe/Brussels", cutOffTime: "12:00" },
    })
  ).id;

  const add = async (hsCodes: string[], data: Prisma.DeclarationUncheckedUpdateInput) => {
    const { id } = await createDeclaration({
      organisationId,
      importerId,
      portId: rotterdam,
      lines: hsCodes.map((hsCode) => ({ hsCode })),
    });
    await prisma.declaration.update({ where: { id }, data });
    return id;
  };

  return {
    organisationId,
    rotterdam,
    antwerp,
    add,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisationId, "DECLARANT")).email),
    broker: await token((await createUser(organisationId, "BROKER")).email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
let own: Org;
let other: Org;

const at = (time: string) => new Date(`${time}Z`);

before(async () => {
  api = await startApi();
  own = await setUp("Asia/Kolkata"); // five and a half hours before UTC
  other = await setUp("UTC");

  // Lodged exactly at the deadline is on time
  await own.add(["940360", "94036010"], {
    status: "CLEARED",
    createdAt: at("2026-10-01T00:00:00"),
    deadlineAt: at("2026-10-10T10:00:00"),
    lodgedAt: at("2026-10-10T10:00:00"),
    heldAt: at("2026-10-11T00:00:00"),
    clearedAt: at("2026-10-11T00:00:00"), // 240 hours
    originCountry: "CN",
    baseCurrency: "INR",
    baseValue: "9007199254740993.01", // more than a float can hold
    grossWeightKg: "100.001",
  });
  // October in UTC, but already November in Kolkata
  await own.add(["940360", "847330"], {
    status: "HELD",
    deadlineAt: at("2026-10-31T18:00:00"),
    lodgedAt: at("2026-10-31T19:00:00"),
    heldAt: at("2026-10-31T20:00:00"),
    originCountry: "CN",
    baseCurrency: "INR",
    baseValue: "10.10",
    grossWeightKg: "0.002",
  });
  await own.add(["080300"], {
    portId: own.antwerp,
    status: "CLEARED",
    createdAt: at("2026-11-01T00:00:00"),
    deadlineAt: at("2026-11-20T00:00:00"),
    lodgedAt: at("2026-11-05T00:00:00"),
    clearedAt: at("2026-11-05T01:30:00"), // 97.5 hours
    originCountry: "EC",
    baseCurrency: "INR",
    baseValue: "0.20",
    grossWeightKg: "5",
  });
  await own.add(["080300"], {
    portId: own.antwerp,
    status: "CLEARED",
    createdAt: at("2026-11-02T00:00:00"),
    deadlineAt: at("2026-11-20T00:00:00"),
    lodgedAt: at("2026-11-21T00:00:00"),
    clearedAt: at("2026-11-22T00:00:00"), // 480 hours
    originCountry: "EC",
    baseCurrency: "EUR", // from before the base currency changed
    baseValue: "7",
    grossWeightKg: "1",
  });
  // Submitted, but never lodged: in no report
  await own.add(["010121"], { status: "REJECTED", baseCurrency: "INR", baseValue: "999" });

  await other.add(["220421"], {
    status: "CLEARED",
    createdAt: at("2026-11-01T00:00:00"),
    lodgedAt: at("2026-11-02T00:00:00"),
    heldAt: at("2026-11-02T00:00:00"),
    clearedAt: at("2026-11-03T00:00:00"),
    originCountry: "FR",
    baseCurrency: "EUR",
    baseValue: "123",
  });
});

after(() => api.stop());

const report = async (name: string, query = "", token = own.admin) => {
  const res = await api.call("GET", `reports/${name}?${query}`, { token });
  assert.equal(res.status, 200, res.text);
  return res.json.data;
};

test("lodgements are counted per port and month, on time and late", async () => {
  const antwerp = { id: own.antwerp, name: "Antwerp" };
  const rotterdam = { id: own.rotterdam, name: "Rotterdam" };
  assert.deepEqual(await report("lodgements"), [
    { month: "2026-11", port: antwerp, onTime: 1, late: 1 },
    { month: "2026-11", port: rotterdam, onTime: 0, late: 1 },
    { month: "2026-10", port: rotterdam, onTime: 1, late: 0 },
  ]);
});

test("values and weights are exact, per origin, month and base currency", async () => {
  const row = (month: string, originCountry: string, baseCurrency: string, baseValue: string, grossWeightKg: string) =>
    ({ month, originCountry, baseCurrency, declarations: 1, baseValue, grossWeightKg });
  assert.deepEqual(await report("values"), [
    row("2026-11", "CN", "INR", "10.10", "0.002"),
    row("2026-11", "EC", "EUR", "7.00", "1.000"),
    row("2026-11", "EC", "INR", "0.20", "5.000"),
    row("2026-10", "CN", "INR", "9007199254740993.01", "100.001"),
  ]);

  // Two in one group are added up
  const extra = await own.add(["940360"], {
    lodgedAt: at("2026-10-05T00:00:00"),
    originCountry: "CN",
    baseCurrency: "INR",
    baseValue: "0.99",
    grossWeightKg: "0.999",
  });
  const october = await report("values", "to=2026-10-31");
  assert.deepEqual(october, [
    { ...row("2026-10", "CN", "INR", "9007199254740994.00", "101.000"), declarations: 2 },
  ]);
  await prisma.declaration.delete({ where: { id: extra } });
});

test("the average time to clearance is over all declarations, not over the months", async () => {
  assert.deepEqual(await report("clearance"), {
    cleared: 3,
    averageHours: "272.5", // (240 + 97.5 + 480) / 3
    months: [
      { month: "2026-11", cleared: 2, averageHours: "288.8" },
      { month: "2026-10", cleared: 1, averageHours: "240.0" },
    ],
  });
});

test("a hold counts once for each tariff chapter of its goods lines", async () => {
  assert.deepEqual(await report("holds"), {
    total: 2,
    chapters: [
      { chapter: "94", holds: 2 }, // two lines of chapter 94 are still one hold
      { chapter: "84", holds: 1 },
    ],
  });
});

test("the date range is in the organisation's timezone and includes both days", async () => {
  const months = async (query: string) =>
    (await report("lodgements", query)).map(({ month }: { month: string }) => month);
  assert.deepEqual(await months("from=2026-11-01&to=2026-11-01"), ["2026-11"]);
  assert.deepEqual(await months("from=2026-10-10&to=2026-10-31"), ["2026-10"]);
  assert.deepEqual(await months("from=2026-10-11&to=2026-10-31"), []);
  assert.equal((await report("holds", "from=2026-11-01")).total, 1);
  assert.equal((await report("clearance", "from=2026-11-06")).averageHours, "480.0");
  assert.deepEqual(await report("clearance", "from=2027-01-01"), {
    cleared: 0,
    averageHours: null,
    months: [],
  });
});

test("only Admins see reports, and only of their own organisation", async () => {
  for (const name of REPORTS) {
    for (const token of [own.declarant, own.broker]) {
      assert.equal((await api.call("GET", `reports/${name}`, { token })).status, 403);
    }
    assert.equal((await api.call("GET", `reports/${name}`)).status, 401);

    const { organisationId } = own;
    const res = await api.call("GET", `reports/${name}?organisationId=${organisationId}`, { token: other.admin });
    assert.equal(res.status, 422);
  }
  assert.deepEqual(await report("holds", "", other.admin), {
    total: 1,
    chapters: [{ chapter: "22", holds: 1 }],
  });
  const values = await report("values", "", other.admin);
  assert.deepEqual(values.map(({ originCountry }: { originCountry: string }) => originCountry), ["FR"]);
  assert.equal((await report("lodgements", "", other.admin)).length, 1);
  assert.equal((await report("clearance", "", other.admin)).cleared, 1);
});

test("wrong dates are refused", async () => {
  for (const query of ["from=2026-13-01", "to=yesterday", "from=2026-11-02&to=2026-11-01", "from=1200-01-01"]) {
    const res = await api.call("GET", `reports/holds?${query}`, { token: own.admin });
    assert.equal(res.status, 422, query);
  }
});
