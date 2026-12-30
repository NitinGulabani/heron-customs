import { prisma } from "./db.js";
import { FIRST_ORGANISATION } from "./seed.js";
import { loadDeclarations } from "./seeds/load.js";

const DEFAULT_TOTAL = 200_000;
const REPORT_EVERY = 10_000;

const seconds = (since: number) => ((Date.now() - since) / 1000).toFixed(0);

async function load() {
  const total = Number(process.argv[2] ?? DEFAULT_TOTAL);
  if (!Number.isInteger(total) || total < 1 || total > 999_999) {
    throw new Error("The number of declarations must be between 1 and 999999");
  }

  const organisation = await prisma.organisation.findFirst({ where: { name: FIRST_ORGANISATION } });
  const person = async (role: "ADMIN" | "DECLARANT") => {
    const user = await prisma.user.findFirst({
      where: { organisationId: organisation?.id, role, isActive: true },
      orderBy: { id: "asc" },
    });
    if (!organisation || !user) throw new Error("Run the seed first: node dist/seed.js");
    return { id: user.id, name: user.name };
  };
  const people = { admin: await person("ADMIN"), declarant: await person("DECLARANT") };
  if (!organisation) return;

  const startedAt = Date.now();
  console.log(`Loading ${total} declarations into ${organisation.name}...`);
  const added = await loadDeclarations({
    organisationId: organisation.id,
    people,
    total,
    onProgress: (loaded) => {
      if (loaded % REPORT_EVERY === 0) console.log(`${loaded} after ${seconds(startedAt)} s`);
    },
  });

  // Without this, MySQL can choose slow plans until it counts the rows itself
  await prisma.$queryRaw`ANALYZE TABLE declarations, goods_lines, review_assignments, audit_logs`;
  console.log(`${added} declarations added in ${seconds(startedAt)} s`);
}

load()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
