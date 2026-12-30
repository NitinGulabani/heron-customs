import assert from "node:assert/strict";
import { after, test } from "node:test";
import { prisma } from "@/db";
import { matchesRule } from "@/lib/approval";
import { calculateDeadline, getDeadlineMark } from "@/lib/datetime";
import { isPdf } from "@/lib/file";
import { readInvoice } from "@/lib/invoice";
import { conditionsSchema } from "@/schemas/approval-rule";
import { seed, seedMasterData, seedRules } from "@/seed";
import { demoInvoices } from "@/seeds/invoices";
import { seedDeclarations } from "@/seeds/declarations";
import { getFile } from "@/storage";
import { createOrganisation, createUser } from "./helper";

after(() => prisma.$disconnect());

const STATES = [
  "RECEIVED", "IN_REVIEW", "RETURNED", "REJECTED", "APPROVED", "LODGED", "HELD", "CLEARED",
];

// A new organisation, so that `now` can be any day
const seedAt = async (key: "alpha" | "beta", now: Date) => {
  const { organisation, admin } = await createOrganisation();
  const { id: organisationId } = organisation;
  await prisma.organisation.update({
    where: { id: organisationId },
    data: { baseCurrency: key === "alpha" ? "INR" : "EUR" },
  });
  await seedMasterData(key, organisationId, now);
  await seedRules(key, organisationId);
  const brokers = [
    await createUser(organisationId, "BROKER"),
    await createUser(organisationId, "BROKER"),
  ];
  const declarant = await createUser(organisationId, "DECLARANT");
  const params = { organisationId, people: { admin, brokers, declarant }, now };

  // Also when two seeds run at the same time
  const counts = await Promise.all([seedDeclarations(params), seedDeclarations(params)]);
  const added = counts[0] + counts[1];
  assert.equal(await seedDeclarations(params), 0, "a second run adds nothing");

  const declarations = await prisma.declaration.findMany({
    where: { organisationId },
    include: { lines: true, reviews: true, port: true },
    orderBy: { id: "asc" },
  });
  assert.equal(declarations.length, added);
  assert.equal(added, 18);
  return { organisationId, declarations };
};

const marksOf = (declarations: Parameters<typeof getDeadlineMark>[0][], now: Date) =>
  declarations.map((declaration) => getDeadlineMark(declaration, now));

for (const key of ["alpha", "beta"] as const) {
  test(`${key}: every state, Due soon and Late, true to the rules and the documents`, async () => {
    const now = new Date("2027-03-03T10:00:00.000Z"); // a Wednesday, outside the fixed rates
    const { organisationId, declarations } = await seedAt(key, now);

    assert.deepEqual(new Set(declarations.map(({ status }) => status)), new Set(STATES));
    const marks = marksOf(declarations, now);
    assert.ok(marks.filter((mark) => mark === "DUE_SOON").length >= 3);
    assert.ok(marks.filter((mark) => mark === "LATE").length >= 5);
    assert.ok(marks.includes(null));

    const rules = await prisma.approvalRule.findMany({
      where: { organisationId },
      orderBy: { position: "asc" },
    });

    for (const declaration of declarations) {
      const { id, port, deadlineAt, arrivalDate, status, reviews } = declaration;
      assert.equal(
        deadlineAt.toISOString(),
        calculateDeadline({ ...port, arrivalDate, leadDays: 1 }).toISOString(),
      );
      const { createdAt, submittedAt, lodgedAt, heldAt, clearedAt } = declaration;
      const dates = [createdAt, submittedAt, lodgedAt, heldAt, clearedAt, now].filter((date) => date !== null);
      assert.deepEqual(dates, [...dates].sort((a, b) => a.getTime() - b.getTime()));

      const file = await getFile(declaration.fileKey);
      assert.ok(file && isPdf(file));
      const { values, lines } = await readInvoice(file);
      const invoice = Object.values(demoInvoices).find(({ exporter }) => exporter === values.exporterName);
      assert.ok(invoice, `unknown exporter ${values.exporterName}`);
      assert.equal(declaration.exporterName, invoice.exporter);
      assert.equal(declaration.invoiceNumber, values.invoiceNumber);
      assert.equal(declaration.totalValue?.toFixed(2), invoice.total.replace(",", ""));
      assert.equal(lines.length, invoice.lines.length);
      assert.equal(declaration.lines.length, invoice.lines.length);
      assert.ok(declaration.lines.every(({ hsCode, netWeightKg }) => hsCode && netWeightKg));

      if (status === "RECEIVED") continue;
      const { baseValue, grossWeightKg, originCountry, importerId } = declaration;
      assert.ok(baseValue && grossWeightKg && originCountry);
      const facts = {
        baseValue: baseValue.toFixed(2),
        grossWeightKg: grossWeightKg.toFixed(3),
        originCountry,
        importerId,
        hsCodes: declaration.lines.flatMap(({ hsCode }) => hsCode ?? []),
      };
      const rule = rules.find(({ matchType, conditions }) =>
        matchesRule({ matchType, conditions: conditionsSchema.parse(conditions) }, facts),
      );
      assert.equal(declaration.ruleName, rule?.name ?? null);

      const approved = reviews.filter(({ decision }) => decision === "APPROVED").length;
      if (["APPROVED", "LODGED", "HELD", "CLEARED"].includes(status)) {
        assert.equal(approved, declaration.requiredApprovals);
      }
      assert.ok(reviews.every(({ userId }) => userId !== declaration.submittedById));
      assert.ok(await prisma.auditLog.count({ where: { declarationId: id, entityType: "GOODS_LINE" } }));
    }

    const numbers = declarations.flatMap(({ invoiceNumber }) => invoiceNumber ?? []);
    assert.equal(new Set(numbers).size, declarations.length);
  });
}

test("on a Saturday the next deadline is used, and becomes Due soon later", async () => {
  const now = new Date("2027-03-06T10:00:00.000Z");
  const { declarations } = await seedAt("alpha", now);
  assert.ok(!marksOf(declarations, now).includes("DUE_SOON"));
  const sunday = new Date("2027-03-07T12:30:00.000Z");
  assert.ok(marksOf(declarations, sunday).includes("DUE_SOON"));
});

test("the whole seed can run twice", async () => {
  const count = async () => {
    const where = { organisation: { name: { in: ["Alpha Brokerage", "Beta Customs"] } } };
    return Promise.all([
      prisma.organisation.count({ where: { name: { in: ["Alpha Brokerage", "Beta Customs"] } } }),
      prisma.user.count({ where }),
      prisma.importer.count({ where }),
      prisma.port.count({ where }),
      prisma.approvalRule.count({ where }),
      prisma.exchangeRate.count({ where }),
      prisma.declaration.count({ where }),
      prisma.goodsLine.count({ where: { declaration: where } }),
      prisma.reviewAssignment.count({ where: { declaration: where } }),
      prisma.auditLog.count({ where }),
    ]);
  };

  await seed();
  const first = await count();
  assert.equal(first[6], 36);
  await seed();
  assert.deepEqual(await count(), first);
});
