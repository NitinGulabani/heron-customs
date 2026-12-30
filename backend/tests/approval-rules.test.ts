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

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const token = async (email: string) => (await api.login(email)).accessToken;
  const broker = await createUser(organisationId, "BROKER");
  const declarant = await createUser(organisationId, "DECLARANT");
  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    adminId: admin.id,
    brokerId: broker.id,
    declarantId: declarant.id,
    admin: await token(admin.email),
    broker: await token(broker.email),
    declarant: await token(declarant.email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
let org: Org;
let other: Org;

before(async () => {
  api = await startApi();
  org = await setUp();
  other = await setUp();
});

after(() => api.stop());

type Condition = { field: string; operator: string; value: unknown };

const over = (value: string) => ({ field: "VALUE", operator: "GREATER_THAN", value });
const from = (value: string) => ({ field: "ORIGIN_COUNTRY", operator: "EQUALS", value });

const ruleBody = (name: string, conditions: Condition[] = [over("0")], change: object = {}) => ({
  name,
  isActive: true,
  matchType: "AND",
  conditions,
  outcome: "REQUIRE_APPROVALS",
  requiredApprovals: 1,
  approverGroup: "ALL_BROKERS",
  approverUserIds: [],
  priority: "HIGH",
  ...change,
});

const rules = (method: string, path: string, body?: object, token = org.admin) =>
  api.call(method, `approval-rules/${path}`, { token, body });

const add = async (body: object, token = org.admin) => {
  const res = await rules("POST", "create", body, token);
  assert.equal(res.status, 201, res.text);
  return res.json.data.id as number;
};

const clear = async () => {
  await prisma.approvalRule.deleteMany({ where: { organisationId: org.organisationId } });
};

type Values = Partial<Parameters<typeof createDeclaration>[0]>;

// The name of the rule that decides for such a declaration
const decidingRule = async (values: Values = {}) => {
  const { organisationId, importerId, portId } = org;
  const { id } = await createDeclaration({ organisationId, importerId, portId, ...values });
  const res = await api.call("POST", `declarations/submit/${id}`, {
    token: org.declarant,
    body: { version: 1 },
  });
  assert.equal(res.status, 200, res.text);
  return res.json.data.ruleName as string | null;
};

test("the first active rule that matches decides, in the Admin's order", async () => {
  await clear();
  const first = await add(ruleBody("First"));
  const second = await add(ruleBody("Second"));
  const never = await add(ruleBody("Never", [over("999999")]));
  assert.equal(await decidingRule(), "First");

  const reordered = await rules("PUT", "reorder", { ids: [never, second, first] });
  assert.deepEqual(
    reordered.json.data.map(({ name, position }: { name: string; position: number }) => [name, position]),
    [["Never", 1], ["Second", 2], ["First", 3]],
  );
  assert.equal(await decidingRule(), "Second");

  await rules("PUT", `status/${second}`, { isActive: false });
  assert.equal(await decidingRule(), "First");

  await rules("DELETE", `remove/${first}`);
  assert.equal(await decidingRule(), null);

  for (const ids of [[never], [never, never], [never, second, first]]) {
    assert.equal((await rules("PUT", "reorder", { ids })).status, 409);
  }
});

test("AND needs every condition and OR needs one", async () => {
  await clear();
  const conditions = [over("500"), from("IT")];
  const id = await add(ruleBody("Both", conditions));
  assert.equal(await decidingRule({ totalValue: "600", originCountry: "IT" }), "Both");
  assert.equal(await decidingRule({ totalValue: "600", originCountry: "CN" }), null);
  assert.equal(await decidingRule({ totalValue: "400", originCountry: "IT" }), null);

  const res = await rules("PUT", `update/${id}`, ruleBody("Either", conditions, { matchType: "OR" }));
  assert.equal(res.status, 200, res.text);
  assert.equal(await decidingRule({ totalValue: "600", originCountry: "CN" }), "Either");
  assert.equal(await decidingRule({ totalValue: "400", originCountry: "IT" }), "Either");
  assert.equal(await decidingRule({ totalValue: "400", originCountry: "CN" }), null);
});

test("every field and operator works", async () => {
  const codes = (...hsCodes: string[]) => ({ lines: hsCodes.map((hsCode) => ({ hsCode })) });
  const cases: [Condition, Values, boolean][] = [
    [{ field: "VALUE", operator: "EQUALS", value: "1000.00" }, {}, true],
    [{ field: "VALUE", operator: "NOT_EQUALS", value: "1000" }, {}, false],
    [over("1000"), {}, false],
    [over("999.99"), {}, true],
    [over("999"), { totalValue: "10000" }, true], // as numbers, not as text
    [{ field: "VALUE", operator: "LESS_THAN", value: "1000.01" }, {}, true],
    [{ field: "VALUE", operator: "ONE_OF", value: ["5", "1000"] }, {}, true],
    [{ field: "GROSS_WEIGHT", operator: "GREATER_THAN", value: "99.999" }, {}, true],
    [{ field: "GROSS_WEIGHT", operator: "LESS_THAN", value: "100" }, {}, false],
    [{ field: "ORIGIN_COUNTRY", operator: "NOT_EQUALS", value: "IT" }, {}, true],
    [{ field: "ORIGIN_COUNTRY", operator: "ONE_OF", value: ["IT", "CN"] }, {}, true],
    [{ field: "TARIFF_CHAPTER", operator: "EQUALS", value: "84" }, codes("940360", "8473300000"), true],
    [{ field: "TARIFF_CHAPTER", operator: "EQUALS", value: "09" }, codes("090121"), true],
    [{ field: "TARIFF_CHAPTER", operator: "NOT_EQUALS", value: "84" }, codes("940360", "847330"), false],
    [{ field: "TARIFF_CHAPTER", operator: "ONE_OF", value: ["61", "62"] }, codes("940360"), false],
    [{ field: "TARIFF_CHAPTER", operator: "GREATER_THAN", value: "90" }, codes("090121", "940360"), true],
    [{ field: "IMPORTER", operator: "EQUALS", value: org.importerId }, {}, true],
    [{ field: "IMPORTER", operator: "NOT_EQUALS", value: org.importerId }, {}, false],
    [{ field: "IMPORTER", operator: "ONE_OF", value: [org.importerId] }, {}, true],
  ];

  for (const [condition, values, matches] of cases) {
    await clear();
    await add(ruleBody("Match", [condition]));
    assert.equal(await decidingRule(values), matches ? "Match" : null, JSON.stringify([condition, values]));
  }
});

test("invalid rules are refused, field by field", async () => {
  const named = { approverGroup: "NAMED_USERS" };
  const cases: [object, string][] = [
    [ruleBody("No conditions", []), "conditions"],
    [ruleBody("Text value", [over("many")]), "conditions.0.value"],
    [ruleBody("Bad chapter", [{ field: "TARIFF_CHAPTER", operator: "EQUALS", value: "8471" }]), "conditions.0.value"],
    [ruleBody("Bad operator", [{ ...from("IT"), operator: "GREATER_THAN" }]), "conditions.0.operator"],
    [ruleBody("Their importer", [{ field: "IMPORTER", operator: "EQUALS", value: other.importerId }]), "conditions.0.value"],
    [ruleBody("Four", undefined, { requiredApprovals: 4 }), "requiredApprovals"],
    [ruleBody("Too few people", undefined, { ...named, requiredApprovals: 2, approverUserIds: [org.brokerId] }), "approverUserIds"],
    [ruleBody("Their broker", undefined, { ...named, approverUserIds: [other.brokerId] }), "approverUserIds"],
    [ruleBody("A declarant", undefined, { ...named, approverUserIds: [org.declarantId] }), "approverUserIds"],
    [{ name: "No reason", isActive: true, matchType: "AND", conditions: [over("0")], outcome: "AUTO_REJECT", rejectReason: " " }, "rejectReason"],
  ];
  for (const [body, field] of cases) {
    const res = await rules("POST", "create", body);
    assert.equal(res.status, 422, `${field}: ${res.text}`);
    assert.ok(res.json.errors[field], `${field}: ${res.text}`);
  }
});

test("only Admins of the organisation manage rules", async () => {
  await clear();
  const id = await add(ruleBody("Ours"));

  for (const token of [org.broker, org.declarant]) {
    for (const [method, path, body] of [
      ["GET", "list"],
      ["GET", "history"],
      ["POST", "create", ruleBody("Mine")],
      ["PUT", `update/${id}`, ruleBody("Mine")],
      ["PUT", `status/${id}`, { isActive: false }],
      ["PUT", "reorder", { ids: [id] }],
      ["DELETE", `remove/${id}`],
    ] as [string, string, object?][]) {
      assert.equal((await rules(method, path, body, token)).status, 403, path);
    }
  }

  assert.equal((await rules("PUT", `update/${id}`, ruleBody("Theirs"), other.admin)).status, 404);
  assert.equal((await rules("PUT", `status/${id}`, { isActive: false }, other.admin)).status, 404);
  assert.equal((await rules("DELETE", `remove/${id}`, undefined, other.admin)).status, 404);
  assert.equal((await rules("PUT", "reorder", { ids: [id] }, other.admin)).status, 409);
  assert.deepEqual((await rules("GET", "list", undefined, other.admin)).json.data, []);
});

test("every change to a rule is in its history, also after it is deleted", async () => {
  const own = await setUp();
  const call = (method: string, path: string, body?: object) => rules(method, path, body, own.admin);
  const a = await add(ruleBody("Rule A"), own.admin);
  const b = await add(ruleBody("Rule B"), own.admin);
  await call("PUT", `update/${a}`, ruleBody("Rule A2", [over("5")]));
  await call("PUT", `update/${a}`, ruleBody("Rule A2", [over("5")])); // changes nothing
  await call("PUT", `status/${a}`, { isActive: false });
  await call("PUT", "reorder", { ids: [b, a] });
  await call("DELETE", `remove/${a}`);

  const { json } = await call("GET", "history?limit=100");
  type Entry = { action: string; ruleName: string; ruleId: number; changes: Record<string, unknown>; user: { id: number } };
  const entries: Entry[] = json.data;
  assert.deepEqual(
    entries.filter(({ ruleId }) => ruleId === a).map(({ action }) => action),
    ["removed", "reordered", "turned_off", "updated", "created"],
  );
  assert.ok(entries.filter(({ ruleId }) => ruleId === a).every(({ ruleName }) => ruleName === "Rule A2"));
  assert.ok(entries.every(({ user }) => user.id === own.adminId));
  const updated = entries.find(({ action }) => action === "updated");
  assert.deepEqual(Object.keys(updated?.changes ?? {}).sort(), ["conditions", "name"]);
  assert.equal(json.meta.total, 7);
});

test("a declaration keeps the name of a deleted rule", async () => {
  await clear();
  const ruleId = await add(ruleBody("Soon gone"));
  const { organisationId, importerId, portId } = org;
  const { id } = await createDeclaration({ organisationId, importerId, portId });
  await api.call("POST", `declarations/submit/${id}`, { token: org.declarant, body: { version: 1 } });
  assert.equal((await rules("DELETE", `remove/${ruleId}`)).status, 200);

  const { json } = await api.call("GET", `declarations/detail/${id}`, { token: org.declarant });
  assert.equal(json.data.ruleName, "Soon gone");
});
