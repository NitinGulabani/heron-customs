import { prisma } from "./db.js";
import { hashPassword } from "./lib/generator/password.js";

const PASSWORD = "Password123!"; // demo only

const organisations = [
  { key: "alpha", name: "Alpha Brokerage", timezone: "Asia/Kolkata", baseCurrency: "INR" },
  { key: "beta", name: "Beta Customs", timezone: "Europe/Amsterdam", baseCurrency: "EUR" },
];

async function main() {
  const passwordHash = await hashPassword(PASSWORD);

  for (const { key, ...data } of organisations) {
    const organisation =
      (await prisma.organisation.findFirst({ where: { name: data.name } })) ??
      (await prisma.organisation.create({ data }));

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
