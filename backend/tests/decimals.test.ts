import assert from "node:assert/strict";
import { after, test } from "node:test";
import { prisma } from "@/db";
import { ExchangeRate } from "@/models";
import { create, findById } from "@/providers/database";
import { createOrganisation } from "./helper";

after(() => prisma.$disconnect());

test("decimals keep every digit and never use exponent notation", async () => {
  const { organisation } = await createOrganisation();

  for (const [currency, rate] of [
    ["AAA", "9999999999.12345678"],
    ["BBB", "0.00000001"],
  ]) {
    const created = (await create({
      model: ExchangeRate,
      data: { organisationId: organisation.id, currency, month: "2026-10", rate },
    })) as { id: number; rate: string };
    assert.equal(created.rate, rate);

    const found = await findById<{ rate: string }>({ model: ExchangeRate, id: created.id });
    assert.equal(found.rate, rate);
  }
});
