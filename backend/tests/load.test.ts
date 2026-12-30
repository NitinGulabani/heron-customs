import assert from "node:assert/strict";
import { after, test } from "node:test";
import { prisma } from "@/db";
import { matchesRule } from "@/lib/approval";
import { calculateDeadline } from "@/lib/datetime";
import { isPdf } from "@/lib/file";
import { readInvoice } from "@/lib/invoice";
import { conditionsSchema } from "@/schemas/approval-rule";
import { seedMasterData, seedRules } from "@/seed";
import { loadDeclarations } from "@/seeds/load";
import { getFile } from "@/storage";
import { createOrganisation, createUser } from "./helper";

after(() => prisma.$disconnect());

test("the large load is true to the rules, deadlines and documents, and can continue", async () => {
  const { organisation, admin } = await createOrganisation();
  const { id: organisationId } = organisation;
  const now = new Date("2026-12-30T10:00:00.000Z");
  await seedMasterData("beta", organisationId, now);
  await seedRules("beta", organisationId);
  await createUser(organisationId, "BROKER");
  await createUser(organisationId, "BROKER");
  const declarant = await createUser(organisationId, "DECLARANT");
  const params = { organisationId, people: { admin, declarant }, now };

  // More than one batch, then the rest, as after a load that was stopped
  assert.equal(await loadDeclarations({ ...params, total: 700 }), 700);
  const extra = await prisma.declaration.findFirstOrThrow({ where: { organisationId } });
  assert.equal(await loadDeclarations({ ...params, total: 800 }), 100);
  assert.equal(await loadDeclarations({ ...params, total: 800 }), 0);

  const declarations = await prisma.declaration.findMany({
    where: { organisationId },
    include: { lines: true, reviews: true, port: true },
    orderBy: { id: "asc" },
  });
  assert.equal(declarations.length, 800);
  assert.equal(new Set(declarations.map(({ externalReference }) => externalReference)).size, 800);
  assert.equal(new Set(declarations.map(({ status }) => status)).size, 8, "every state");

  const days = declarations.map(({ createdAt }) => createdAt.getTime() / 86_400_000);
  assert.ok(Math.max(...days) - Math.min(...days) > 600, "spread over two years");

  const rules = await prisma.approvalRule.findMany({
    where: { organisationId },
    orderBy: { position: "asc" },
  });
  const audit = await prisma.auditLog.findMany({ where: { organisationId }, orderBy: { id: "asc" } });

  for (const declaration of declarations) {
    const { id, port, status, reviews, lines, version, submittedAt, arrivalDate } = declaration;
    assert.equal(
      declaration.deadlineAt.toISOString(),
      calculateDeadline({ ...port, arrivalDate, leadDays: 1 }).toISOString(),
    );

    const { createdAt, lodgedAt, heldAt, clearedAt, updatedAt } = declaration;
    const dates = [createdAt, submittedAt, lodgedAt, heldAt, clearedAt, updatedAt, now].filter((date) => date !== null);
    assert.deepEqual(dates, [...dates].sort((a, b) => a.getTime() - b.getTime()));

    const steps = audit.filter((entry) => entry.declarationId === id && entry.entityType === "DECLARATION");
    // Confirming the lines is one change, with an entry for each line
    assert.equal(version, steps.length + (submittedAt ? 1 : 0));
    assert.equal(steps[0].action, "created");
    assert.ok(lines.length && lines.every(({ confirmed }) => confirmed === Boolean(submittedAt)));

    if (!submittedAt) {
      assert.equal(status, "RECEIVED");
      continue;
    }
    const { baseValue, grossWeightKg, originCountry, importerId } = declaration;
    assert.ok(baseValue && grossWeightKg && originCountry);
    const facts = {
      baseValue: baseValue.toFixed(2),
      grossWeightKg: grossWeightKg.toFixed(3),
      originCountry,
      importerId,
      hsCodes: lines.flatMap(({ hsCode }) => hsCode ?? []),
    };
    const rule = rules.find(({ matchType, conditions }) =>
      matchesRule({ matchType, conditions: conditionsSchema.parse(conditions) }, facts),
    );
    assert.equal(declaration.ruleName, rule?.name ?? null);
    assert.ok(reviews.every(({ userId }) => userId !== declaration.submittedById));
    if (["APPROVED", "LODGED", "HELD", "CLEARED"].includes(status)) {
      const approved = reviews.filter(({ decision }) => decision === "APPROVED").length;
      assert.equal(approved, declaration.requiredApprovals);
    }
  }

  const file = await getFile(extra.fileKey);
  assert.ok(file && isPdf(file));
  const { values } = await readInvoice(file);
  assert.equal(extra.invoiceNumber, values.invoiceNumber);
  assert.equal(extra.totalValue?.toFixed(2), values.totalValue);
});
