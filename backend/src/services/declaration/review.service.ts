import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, NotFound, Validation } from "@/exceptions";
import declarationMessages from "@/messages/declaration";
import { Declaration, GoodsLine } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { UpdateDeclarationDto } from "@/schemas/declaration";
import { AuditService, Changes } from "@/services/audit";
import { AuthUser } from "@/types/auth";
import { BaseType } from "@/types/api/service";
import DeclarationService from "./declaration.service";
import { isEditable, toConfidence, toEditedFields } from "./editing";
import { visibleDeclarations } from "./visibility";

type LineDto = UpdateDeclarationDto["lines"][number];
type SavedLine = Prisma.GoodsLineGetPayload<object>;
type SavedDeclaration = Prisma.DeclarationGetPayload<{ include: { lines: true } }>;

const places = (value: Prisma.Decimal | string | null, scale: number) => {
  return value === null ? null : new Prisma.Decimal(value).toFixed(scale);
};

const compare = <T extends Record<string, string | boolean | null>>(before: T, after: T) => {
  const changes: Changes = {};
  for (const key of Object.keys(after)) {
    if (before[key] !== after[key]) changes[key] = [before[key], after[key]];
  }
  return changes;
};

const without = (confidence: Record<string, number>, changes: Changes) => {
  return Object.fromEntries(Object.entries(confidence).filter(([key]) => !(key in changes)));
};

const savedValues = (saved: SavedDeclaration) => ({
  exporterName: saved.exporterName,
  invoiceNumber: saved.invoiceNumber,
  invoiceDate: saved.invoiceDate?.toISOString().slice(0, 10) ?? null,
  currency: saved.currency,
  totalValue: places(saved.totalValue, 2),
  grossWeightKg: places(saved.grossWeightKg, 3),
  originCountry: saved.originCountry,
  category: saved.category,
});

const newValues = (data: UpdateDeclarationDto): ReturnType<typeof savedValues> => ({
  exporterName: data.exporterName,
  invoiceNumber: data.invoiceNumber,
  invoiceDate: data.invoiceDate,
  currency: data.currency,
  totalValue: places(data.totalValue, 2),
  grossWeightKg: places(data.grossWeightKg, 3),
  originCountry: data.originCountry,
  category: data.category,
});

const lineValues = (line: SavedLine | LineDto) => ({
  description: line.description,
  hsCode: line.hsCode,
  quantity: places(line.quantity, 3),
  netWeightKg: places(line.netWeightKg, 3),
  confirmed: line.confirmed,
});

type SaveLinesParams = { saved: SavedDeclaration; lines: LineDto[]; user: AuthUser };

// Returns whether any line was added, changed or removed
const saveLines = async ({ saved, lines, user }: SaveLinesParams) => {
  const { id: declarationId, organisationId } = saved;
  const savedLines = new Map(saved.lines.map((line) => [line.id, line]));
  const kept = new Set(lines.flatMap(({ id }) => id ?? []));
  const removed = saved.lines.filter(({ id }) => !kept.has(id));
  let isChanged = removed.length > 0;

  const audit = (entityId: number, action: string, changes: Changes) => {
    return AuditService.record({
      user,
      entityType: "GOODS_LINE",
      entityId,
      declarationId,
      action,
      changes,
    });
  };

  for (const [index, line] of lines.entries()) {
    const position = index + 1;
    const values = lineValues(line);

    if (!line.id) {
      const created = await GoodsLine.create({
        data: { ...values, organisationId, declarationId, position },
      });
      await audit(
        created.id,
        "created",
        Object.fromEntries(Object.entries(values).map(([key, value]) => [key, [null, value]])),
      );
      isChanged = true;
      continue;
    }

    const current = savedLines.get(line.id);
    if (!current) {
      throw new Validation({ [`lines.${index}.description`]: declarationMessages.line.notFound });
    }

    const changes = compare(lineValues(current), values);
    const hasChanges = Object.keys(changes).length > 0;

    if (hasChanges || current.position !== position) {
      await GoodsLine.update({
        where: { id: line.id },
        data: { ...values, position, confidence: without(toConfidence(current.confidence), changes) },
      });
      isChanged = true;
    }
    if (hasChanges) await audit(line.id, "updated", changes);
  }

  if (removed.length) {
    await GoodsLine.deleteMany({
      where: { declarationId, id: { in: removed.map(({ id }) => id) } },
    });
  }
  for (const line of removed) {
    await audit(
      line.id,
      "removed",
      Object.fromEntries(Object.entries(lineValues(line)).map(([key, value]) => [key, [value, null]])),
    );
  }

  return isChanged;
};

const update = async ({
  id,
  data,
  user,
}: BaseType & { id: number; data: UpdateDeclarationDto }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  await transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "share" });
      await lockRow({ table: "declarations", id, organisationId, mode: "update" });

      const saved = await Declaration.findFirst({
        where: { AND: [visibleDeclarations(actor), { id }] },
        include: { lines: true },
      });

      if (!saved) throw new NotFound(declarationMessages.notFound);
      if (saved.version !== data.version) throw new Conflict(declarationMessages.changed);
      if (!isEditable(saved.status)) throw new Conflict(declarationMessages.locked);

      const values = newValues(data);
      const changes = compare(savedValues(saved), values);
      const changedFields = Object.keys(changes);
      const hasNewLines = await saveLines({ saved, lines: data.lines, user: actor });

      if (!changedFields.length && !hasNewLines) return;

      const editedFields = new Set([
        ...toEditedFields(saved.editedFields),
        ...changedFields,
        ...(hasNewLines ? ["lines"] : []),
      ]);

      await Declaration.update({
        where: { id },
        data: {
          ...values,
          invoiceDate: values.invoiceDate && new Date(`${values.invoiceDate}T00:00:00.000Z`),
          confidence: without(toConfidence(saved.confidence), changes),
          editedFields: [...editedFields],
          version: { increment: 1 },
        },
      });

      if (changedFields.length) {
        await AuditService.record({
          user: actor,
          entityType: "DECLARATION",
          entityId: id,
          declarationId: id,
          action: "updated",
          changes,
        });
      }
    },
    { timeout: 30_000 },
  );

  return DeclarationService.detail({ id, user });
};

const DeclarationReviewService = { update };

export default DeclarationReviewService;
