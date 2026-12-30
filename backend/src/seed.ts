import { prisma } from "./db.js";
import { hashPassword } from "./lib/generator/password.js";

const PASSWORD = "Password123!"; // demo only

const organisations = [
  { key: "alpha" as const, name: "Alpha Brokerage", timezone: "Asia/Kolkata", baseCurrency: "INR" },
  { key: "beta" as const, name: "Beta Customs", timezone: "Europe/Amsterdam", baseCurrency: "EUR" },
];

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

// Invented rates. The samples use USD; the Italian one prints no currency, so
// EUR is there for a declarant who enters it.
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

// Safe to run again: it only adds what is missing
async function seedMasterData(key: "alpha" | "beta", organisationId: number) {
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
    data: exchangeRates[key].map((rate) => ({ organisationId, ...rate })),
    skipDuplicates: true,
  });
}

async function main() {
  const passwordHash = await hashPassword(PASSWORD);

  for (const { key, ...data } of organisations) {
    const organisation =
      (await prisma.organisation.findFirst({ where: { name: data.name } })) ??
      (await prisma.organisation.create({ data }));

    await seedMasterData(key, organisation.id);

    for (const role of ["ADMIN", "BROKER", "DECLARANT"] as const) {
      const email = `${role.toLowerCase()}@${key}.test`;
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          role,
          name: `${data.name} ${role.toLowerCase()}`,
          timezone: data.timezone,
          organisationId: organisation.id,
          passwordHash,
        },
      });
      console.log(`${email} / ${PASSWORD}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
