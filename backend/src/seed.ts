import { DateTime } from "luxon";
import { prisma } from "./db.js";
import { hashPassword } from "./lib/generator/password.js";
import { seedDeclarations } from "./seeds/declarations.js";

const PASSWORD = "Password123!"; // demo only

const organisations = [
  { key: "alpha" as const, name: "Alpha Brokerage", timezone: "Asia/Kolkata", baseCurrency: "INR" },
  { key: "beta" as const, name: "Beta Customs", timezone: "Europe/Amsterdam", baseCurrency: "EUR" },
];

const FIRST_ORGANISATION = organisations[0].name;

const importers = {
  alpha: [
    { name: "Malabar Home Furnishings", country: "IN", taxNumber: "DEMO-IN-10001" },
    { name: "Deccan Machine Tools", country: "IN", taxNumber: "DEMO-IN-10002" },
    { name: "Coromandel Apparel", country: "IN", taxNumber: "DEMO-IN-10003" },
  ],
  beta: [
    { name: "Maas Interieur", country: "NL", taxNumber: "DEMO-NL-20001" },
    { name: "Rhein Werkzeuge", country: "DE", taxNumber: "DEMO-DE-20002" },
    { name: "Amstel Mode", country: "NL", taxNumber: "DEMO-NL-20003" },
  ],
};

const ports = {
  alpha: [
    { name: "Nhava Sheva", timezone: "Asia/Kolkata", cutOffTime: "17:00" },
    { name: "Singapore", timezone: "Asia/Singapore", cutOffTime: "18:00" },
    { name: "Rotterdam", timezone: "Europe/Amsterdam", cutOffTime: "16:00" },
  ],
  beta: [
    { name: "Rotterdam", timezone: "Europe/Amsterdam", cutOffTime: "16:00" },
    { name: "Felixstowe", timezone: "Europe/London", cutOffTime: "15:30" },
    { name: "New York", timezone: "America/New_York", cutOffTime: "14:00" },
  ],
};

// Invented rates for the currencies in the samples: USD, and EUR on the Italian one
const exchangeRates = {
  alpha: [
    { currency: "USD", month: "2026-10", rate: "88.10" },
    { currency: "USD", month: "2026-11", rate: "88.45" },
    { currency: "USD", month: "2026-12", rate: "88.70" },
    { currency: "EUR", month: "2026-10", rate: "102.30" },
    { currency: "EUR", month: "2026-11", rate: "102.85" },
    { currency: "EUR", month: "2026-12", rate: "103.20" },
  ],
  beta: [
    { currency: "USD", month: "2026-10", rate: "0.8612" },
    { currency: "USD", month: "2026-11", rate: "0.8600" },
    { currency: "USD", month: "2026-12", rate: "0.8595" },
  ],
};

// The demo invoices are dated relative to today, so recent months need a rate too
const recentRates = (key: "alpha" | "beta", now: Date) => {
  const latest = new Map(exchangeRates[key].map(({ currency, rate }) => [currency, rate]));
  const months = [-2, -1, 0].map((offset) =>
    DateTime.fromJSDate(now, { zone: "utc" }).plus({ months: offset }).toFormat("yyyy-MM"),
  );
  return [...latest].flatMap(([currency, rate]) =>
    months.map((month) => ({ currency, month, rate })),
  );
};

const chapterIn = (value: string[]) => ({ field: "TARIFF_CHAPTER", operator: "ONE_OF", value });
const originIs = (value: string) => ({ field: "ORIGIN_COUNTRY", operator: "EQUALS", value });
const valueOver = (value: string) => ({ field: "VALUE", operator: "GREATER_THAN", value });
const heavierThan = (value: string) => ({ field: "GROSS_WEIGHT", operator: "GREATER_THAN", value });

// In the order in which they are checked. The first match decides.
const approvalRules = (highValue: string, apparelValue: string) => [
  {
    name: "Embargoed origin",
    matchType: "AND" as const,
    conditions: [originIs("KP")],
    outcome: "AUTO_REJECT" as const,
    rejectReason: "Goods from this country cannot be imported",
  },
  {
    name: "High value",
    matchType: "AND" as const,
    conditions: [valueOver(highValue)],
    outcome: "REQUIRE_APPROVALS" as const,
    requiredApprovals: 2,
    approverGroup: "ALL_BROKERS" as const,
    priority: "HIGH" as const,
  },
  {
    name: "Bangladeshi apparel over the limit",
    matchType: "AND" as const,
    conditions: [chapterIn(["61", "62"]), originIs("BD"), valueOver(apparelValue)],
    outcome: "REQUIRE_APPROVALS" as const,
    requiredApprovals: 1,
    approverGroup: "ALL_ADMINS" as const,
    priority: "NORMAL" as const,
  },
  {
    name: "Machinery or heavy shipment",
    matchType: "OR" as const,
    conditions: [chapterIn(["84", "85"]), heavierThan("10000")],
    outcome: "REQUIRE_APPROVALS" as const,
    requiredApprovals: 1,
    approverGroup: "ALL_BROKERS" as const,
    priority: "URGENT" as const,
  },
];

// Limits are in the base currency: INR for Alpha and EUR for Beta
const rules = {
  alpha: approvalRules("5000000", "1000000"),
  beta: approvalRules("50000", "10000"),
};

// Safe to run again: it only adds what is missing
async function seedMasterData(key: "alpha" | "beta", organisationId: number, now = new Date()) {
  for (const importer of importers[key]) {
    const where = { organisationId, name: importer.name };
    if (!(await prisma.importer.findFirst({ where }))) {
      await prisma.importer.create({ data: { organisationId, ...importer } });
    }
  }

  await prisma.port.createMany({
    data: ports[key].map((port) => ({ organisationId, ...port })),
    skipDuplicates: true,
  });

  await prisma.exchangeRate.createMany({
    data: [...exchangeRates[key], ...recentRates(key, now)].map((rate) => ({ organisationId, ...rate })),
    skipDuplicates: true,
  });
}

async function seedRules(key: "alpha" | "beta", organisationId: number) {
  for (const rule of rules[key]) {
    if (await prisma.approvalRule.findFirst({ where: { organisationId, name: rule.name } })) continue;

    const last = await prisma.approvalRule.aggregate({
      where: { organisationId },
      _max: { position: true },
    });
    await prisma.approvalRule.create({
      data: { ...rule, organisationId, position: (last._max.position ?? 0) + 1 },
    });
  }
}

const people = [
  { login: "admin", role: "ADMIN" },
  { login: "broker", role: "BROKER" },
  { login: "broker2", role: "BROKER" },
  { login: "declarant", role: "DECLARANT" },
] as const;

async function seed() {
  const passwordHash = await hashPassword(PASSWORD);

  for (const { key, ...data } of organisations) {
    const organisation =
      (await prisma.organisation.findFirst({ where: { name: data.name } })) ??
      (await prisma.organisation.create({ data }));

    await seedMasterData(key, organisation.id);
    await seedRules(key, organisation.id);

    const users = new Map<string, { id: number; name: string }>();
    for (const { login, role } of people) {
      const email = `${login}@${key}.test`;
      const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          role,
          name: `${data.name} ${login}`,
          timezone: data.timezone,
          organisationId: organisation.id,
          passwordHash,
        },
      });
      users.set(login, user);
      console.log(`${email} / ${PASSWORD}`);
    }

    const person = (login: (typeof people)[number]["login"]) => {
      const user = users.get(login);
      if (!user) throw new Error(`No user ${login}`);
      return { id: user.id, name: user.name };
    };
    const added = await seedDeclarations({
      organisationId: organisation.id,
      people: {
        admin: person("admin"),
        brokers: [person("broker"), person("broker2")],
        declarant: person("declarant"),
      },
    });
    console.log(`${data.name}: ${added} demo declarations added`);
  }
}

// Tests import the parts without running it
if (require.main === module) {
  seed()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

export { FIRST_ORGANISATION, seed, seedMasterData, seedRules };
