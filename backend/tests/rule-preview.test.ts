import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { DeclarationStatus } from "@/generated/prisma/client";
import { prisma } from "@/db";
import { matchesRule, RuleFacts } from "@/lib/approval";
import { multiply } from "@/lib/invoice/decimal";
import type { ConditionDto } from "@/schemas/approval-rule";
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
  await createUser(organisationId, "BROKER");
  return {
    organisationId,
    portId: (await createPort(organisationId)).id,
    importerIds: [
      (await createImporter(organisationId)).id,
      (await createImporter(organisationId)).id,
      (await createImporter(organisationId)).id,
    ],
    admin: await token(admin.email),
    declarant: await token((await createUser(organisationId, "DECLARANT")).email),
    broker: await token((await createUser(organisationId, "BROKER")).email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;

before(async () => {
  api = await startApi();
});

after(() => api.stop());

type Draft = { matchType: "AND" | "OR"; conditions: ConditionDto[] };
type Preview = {
  total: number;
  baseCurrency: string;
  declarations: { id: number; baseValue: string | null; chapters: string[] }[];
};

const call = (org: Org, body: object, token = org.admin) =>
  api.call("POST", "approval-rules/preview", { token, body });

const preview = async (org: Org, draft: Draft): Promise<Preview> => {
  const res = await call(org, draft);
  assert.equal(res.status, 200, res.text);
  return res.json.data;
};

const idsOf = ({ declarations }: Preview) => declarations.map(({ id }) => id).sort((a, b) => a - b);
const one = (condition: ConditionDto): Draft => ({ matchType: "AND", conditions: [condition] });
const over = (value: string) => one({ field: "VALUE", operator: "GREATER_THAN", value });

// The same "random" numbers in every run, so that a failure can be repeated
const createRandom = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const random = createRandom(20261231);
const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
const some = <T>(items: readonly T[]) => Array.from({ length: 1 + Math.floor(random() * 3) }, () => pick(items));

const VALUES = ["0", "500", "999.99", "1000", "1000.01", "1150.58", "25000.5", "9007199254740993.01"];
const WEIGHTS = ["1", "99.999", "100", "100.001", "2480"];
const COUNTRIES = ["CN", "IT", "NL"];
const CHAPTERS = ["09", "61", "84", "94"];
const RATES = { USD: "0.92046", GBP: "1.155" } as const;
const NUMBER_OPERATORS = ["EQUALS", "NOT_EQUALS", "GREATER_THAN", "LESS_THAN", "ONE_OF"];
const CHOICE_OPERATORS = ["EQUALS", "NOT_EQUALS", "ONE_OF"];

type Saved = { id: number; facts: RuleFacts };

const addDeclarations = async (org: Org, count: number) => {
  const { organisationId, portId } = org;
  await prisma.exchangeRate.createMany({
    data: Object.entries(RATES).map(([currency, rate]) => ({
      organisationId, currency, rate, month: "2026-10",
    })),
  });

  const saved: Saved[] = [];
  for (let index = 0; index < count; index += 1) {
    const status = pick<DeclarationStatus>(["RECEIVED", "RETURNED", "IN_REVIEW", "REJECTED", "CLEARED"]);
    const currency = pick(["EUR", "USD", "GBP"] as const);
    const totalValue = pick(VALUES.slice(1, 7));
    const facts: RuleFacts = {
      baseValue: currency === "EUR" ? totalValue : multiply(totalValue, RATES[currency], 2),
      grossWeightKg: pick(WEIGHTS),
      originCountry: pick(COUNTRIES),
      importerId: pick(org.importerIds),
      hsCodes: some(CHAPTERS).map((chapter) => `${chapter}0121`),
    };
    const { id } = await createDeclaration({
      organisationId, portId, status, currency, totalValue,
      importerId: facts.importerId,
      grossWeightKg: facts.grossWeightKg,
      originCountry: facts.originCountry,
      lines: facts.hsCodes.map((hsCode) => ({ hsCode })),
    });
    const isEditable = status === "RECEIVED" || status === "RETURNED";
    if (!isEditable || status === "RETURNED") {
      // A returned one keeps an old value, which submitting it again replaces
      await prisma.declaration.update({
        where: { id },
        data: { baseCurrency: "EUR", baseValue: isEditable ? "123456" : facts.baseValue },
      });
    }
    saved.push({ id, facts });
  }
  return saved;
};

const randomCondition = (org: Org): ConditionDto => {
  const field = pick(["VALUE", "GROSS_WEIGHT", "ORIGIN_COUNTRY", "TARIFF_CHAPTER", "IMPORTER"] as const);
  const choices = {
    VALUE: [...VALUES, "920.46", "1155"],
    GROSS_WEIGHT: [...WEIGHTS, "0100.0"],
    ORIGIN_COUNTRY: [...COUNTRIES, "FR"],
    TARIFF_CHAPTER: [...CHAPTERS, "10"],
    IMPORTER: org.importerIds,
  }[field];
  const isChoice = field === "ORIGIN_COUNTRY" || field === "IMPORTER";
  const operator = pick(isChoice ? CHOICE_OPERATORS : NUMBER_OPERATORS);
  const value = operator === "ONE_OF" ? some<string | number>(choices) : pick<string | number>(choices);
  return { field, operator, value } as ConditionDto;
};

test("the preview finds exactly what the real matching finds", async () => {
  const org = await setUp();
  const other = await setUp();
  const saved = await addDeclarations(org, 20); // all of them fit in one preview
  await addDeclarations(other, 5);

  let found = 0;
  const seen = new Set<string>();
  for (let index = 0; index < 400; index += 1) {
    const draft: Draft = {
      matchType: pick(["AND", "OR"] as const),
      conditions: Array.from({ length: 1 + (index % 3) }, () => randomCondition(org)),
    };
    const expected = saved.filter(({ facts }) => matchesRule(draft, facts)).map(({ id }) => id);
    const result = await preview(org, draft);
    assert.deepEqual(idsOf(result), expected, JSON.stringify(draft));
    assert.equal(result.total, expected.length);
    found += expected.length;
    draft.conditions.forEach(({ field, operator }) => seen.add(`${field} ${operator}`));
  }
  assert.ok(found > 400 && found < 7600, "the rules are not all or nothing");
  assert.equal(seen.size, 21, "every operator of every field was used");
});

test("submitting then really uses the rule for the previewed declarations", async () => {
  const org = await setUp();
  const { organisationId, portId, importerIds: [importerId] } = org;
  await prisma.exchangeRate.create({
    data: { organisationId, currency: "USD", month: "2026-10", rate: "0.5" },
  });
  const ids: number[] = [];
  for (const values of [
    { totalValue: "1000" },
    { totalValue: "1000.01" },
    { totalValue: "2000.01", currency: "USD" }, // 1000.005, which becomes 1000.01
    { totalValue: "2000", currency: "USD" },
    { totalValue: "5", lines: [{ hsCode: "090121" }, { hsCode: "8471300000" }] },
  ]) {
    ids.push((await createDeclaration({ organisationId, portId, importerId, ...values })).id);
  }
  const draft: Draft = {
    matchType: "OR",
    conditions: [...over("1000").conditions, { field: "TARIFF_CHAPTER", operator: "EQUALS", value: "84" }],
  };
  const previewed = idsOf(await preview(org, draft));
  assert.deepEqual(previewed, [ids[1], ids[2], ids[4]]);

  const created = await api.call("POST", "approval-rules/create", {
    token: org.admin,
    body: {
      ...draft, name: "Draft", isActive: true, outcome: "REQUIRE_APPROVALS",
      requiredApprovals: 1, approverGroup: "ALL_BROKERS", priority: "HIGH",
    },
  });
  assert.equal(created.status, 201, created.text);

  for (const id of ids) {
    const res = await api.call("POST", `declarations/submit/${id}`, { token: org.declarant, body: { version: 1 } });
    assert.equal(res.status, 200, res.text);
    assert.equal(res.json.data.ruleName, previewed.includes(id) ? "Draft" : null, `declaration ${id}`);
  }
  assert.deepEqual(idsOf(await preview(org, draft)), previewed, "and the same after they are submitted");
});

test("a declaration with a missing value only counts when the rest decides", async () => {
  const org = await setUp();
  const { organisationId, portId, importerIds: [importerId] } = org;
  const add = async (values: object) =>
    (await createDeclaration({ organisationId, portId, importerId, ...values })).id;
  const noRate = await add({ currency: "JPY" });
  const noCurrency = await add({ currency: null });
  const noCode = await add({ lines: [{ hsCode: "090121" }, { hsCode: null }] });
  const noLines = await add({ lines: [] });
  const complete = await add({ lines: [{ hsCode: "090121" }] });

  assert.deepEqual(idsOf(await preview(org, over("0"))), [noCode, noLines, complete]);
  const notZero = one({ field: "VALUE", operator: "NOT_EQUALS", value: "0" });
  assert.deepEqual(idsOf(await preview(org, notZero)), [noCode, noLines, complete]);

  const either: Draft = {
    matchType: "OR",
    conditions: [...over("0").conditions, { field: "ORIGIN_COUNTRY", operator: "EQUALS", value: "CN" }],
  };
  assert.deepEqual(idsOf(await preview(org, either)), [noRate, noCurrency, noCode, noLines, complete]);

  const chapter = (operator: "EQUALS" | "NOT_EQUALS", value: string) =>
    preview(org, one({ field: "TARIFF_CHAPTER", operator, value }));
  assert.deepEqual(idsOf(await chapter("EQUALS", "09")), [noCode, complete]);
  assert.deepEqual(idsOf(await chapter("NOT_EQUALS", "84")), [noRate, noCurrency, complete]);
});

test("it shows the 20 newest, counts all, and saves nothing", async () => {
  const org = await setUp();
  const { organisationId, portId, importerIds: [importerId] } = org;
  const ids: number[] = [];
  for (let index = 0; index < 23; index += 1) {
    const { id } = await createDeclaration({ organisationId, portId, importerId });
    ids.push(id);
    // The oldest ids are the newest declarations
    await prisma.declaration.update({
      where: { id },
      data: { createdAt: new Date(Date.UTC(2026, 0, 30 - index)) },
    });
  }
  const state = async () => ({
    rules: await prisma.approvalRule.count({ where: { organisationId } }),
    audit: await prisma.auditLog.count({ where: { organisationId } }),
    declarations: await prisma.declaration.findMany({ where: { organisationId }, orderBy: { id: "asc" } }),
  });
  const before = await state();

  const res = await call(org, over("999"));
  assert.equal(res.json.data.total, 23);
  assert.deepEqual(res.json.data.declarations.map(({ id }: { id: number }) => id), ids.slice(0, 20));
  assert.ok(!res.text.includes(TAX_NUMBER));
  const [first] = res.json.data.declarations;
  assert.deepEqual([Number(first.baseValue), first.chapters], [1000, ["94"]]);

  assert.deepEqual(await preview(org, over("1000")), { total: 0, baseCurrency: "EUR", declarations: [] });
  assert.deepEqual(await state(), before);
});

test("only Admins preview, and only the declarations of their organisation", async () => {
  const org = await setUp();
  const other = await setUp();
  const { organisationId, portId, importerIds: [importerId] } = org;
  const { id } = await createDeclaration({ organisationId, portId, importerId });

  for (const token of [org.declarant, org.broker]) {
    assert.equal((await call(org, over("0"), token)).status, 403);
  }
  assert.equal((await api.call("POST", "approval-rules/preview", { body: over("0") })).status, 401);
  assert.deepEqual(idsOf(await preview(org, over("0"))), [id]);

  const code = { field: "TARIFF_CHAPTER", operator: "EQUALS", value: "94" } as const;
  for (const draft of [over("0"), one(code), one({ ...code, operator: "NOT_EQUALS", value: "84" })]) {
    assert.equal((await preview(other, draft)).total, 0);
  }

  const theirs = await call(other, one({ field: "IMPORTER", operator: "EQUALS", value: importerId }));
  assert.equal(theirs.status, 422);
  assert.ok(theirs.json.errors["conditions.0.value"]);
  assert.equal((await call(other, { ...over("0"), organisationId })).status, 422);
});

test("an invalid draft is refused, field by field", async () => {
  const org = await setUp();
  const cases: [object, string][] = [
    [{ matchType: "AND", conditions: [] }, "conditions"],
    [{ matchType: "XOR", conditions: over("0").conditions }, "matchType"],
    [over("many"), "conditions.0.value"],
    [over("1' OR '1'='1"), "conditions.0.value"],
  ];
  for (const [body, field] of cases) {
    const res = await call(org, body);
    assert.equal(res.status, 422, res.text);
    assert.ok(res.json.errors[field], `${field}: ${res.text}`);
  }
});
