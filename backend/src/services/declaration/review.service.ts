import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, NotFound, Validation } from "@/exceptions";
import { calculateDeadline } from "@/lib/datetime";
import declarationMessages from "@/messages/declaration";
import importerMessages from "@/messages/importer";
import portMessages from "@/messages/port";
import { Declaration, GoodsLine } from "@/models";
import { ImporterRepository } from "@/repositories/importer";
import { OrganisationRepository } from "@/repositories/organisation";
import { PortRepository } from "@/repositories/port";
import { UpdateDeclarationDto } from "@/schemas/declaration";
import { AuditService, Changes } from "@/services/audit";
import { AuthUser } from "@/types/auth";
import { BaseType } from "@/types/api/service";
import { changeDeclaration } from "./change";
import DeclarationService from "./declaration.service";
import { isEditable, toConfidence, toEditedFields } from "./editing";
import { visibleDeclarations } from "./visibility";

type LineDto = UpdateDeclarationDto["lines"][number];
type SavedLine = Prisma.GoodsLineGetPayload<object>;
type SavedDeclaration = Prisma.DeclarationGetPayload<{ include: { lines: true } }>;

const places = (value: Prisma.Decimal | string | null, scale: number) => {
  return value === null ? null : new Prisma.Decimal(value).toFixed(scale);
};

const compare = <T extends Record<string, string | number | boolean | null>>(before: T, after: T) => {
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

type ShipmentDto = NonNullable<UpdateDeclarationDto["shipment"]>;

const shipmentValues = ({ importerId, portId, arrivalDate }: ShipmentDto) => ({
  importerId,
  portId,
  arrivalDate: arrivalDate.toISOString().slice(0, 10),
});

// Checks a new importer, port and arrival date, and works out the deadline.
// The port must be locked, so that its cut-off time stays the same.
const changeShipment = async (saved: SavedDeclaration, shipment?: ShipmentDto) => {
  const changes = shipment ? compare(shipmentValues(saved), shipmentValues(shipment)) : {};
  if (!shipment || !Object.keys(changes).length) return { data: {}, changes: {} };

  const { importerId, portId, arrivalDate } = shipment;
  const condition = { organisationId: saved.organisationId };
  const importer = await ImporterRepository.findById({ id: importerId, condition });
  const port = await PortRepository.findById({ id: portId, condition });

  const errors: Record<string, string> = {};
  if (!importer) errors["shipment.importerId"] = importerMessages.notFound;
  if (!port) errors["shipment.portId"] = portMessages.notFound;
  // It can stay on a port that was turned off later
  else if (changes.portId && !port.isActive) errors["shipment.portId"] = portMessages.inactive;
  if (!port || Object.keys(errors).length) throw new Validation(errors);

  if (!changes.portId && !changes.arrivalDate) return { data: { importerId }, changes };

  const { lodgementLeadDays } = await OrganisationRepository.findSettings(saved.organisationId);
  const deadlineAt = calculateDeadline({
    arrivalDate,
    timezone: port.timezone,
    cutOffTime: port.cutOffTime,
    leadDays: lodgementLeadDays,
  });
  const deadline = compare(
    { deadlineAt: saved.deadlineAt.toISOString() },
    { deadlineAt: deadlineAt.toISOString() },
  );

  return {
    data: { importerId, portId, arrivalDate, deadlineAt },
    changes: { ...changes, ...deadline },
  };
};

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

  await changeDeclaration(id, organisationId, async () => {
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
    const shipment = await changeShipment(saved, data.shipment);
    const hasNewShipment = Object.keys(shipment.changes).length > 0;
    const hasNewLines = await saveLines({ saved, lines: data.lines, user: actor });

    if (!changedFields.length && !hasNewShipment && !hasNewLines) return;

    const editedFields = new Set([
      ...toEditedFields(saved.editedFields),
      ...changedFields,
      ...(hasNewLines ? ["lines"] : []),
    ]);

    await Declaration.update({
      where: { id },
      data: {
        ...values,
        ...shipment.data,
        invoiceDate: values.invoiceDate && new Date(`${values.invoiceDate}T00:00:00.000Z`),
        confidence: without(toConfidence(saved.confidence), changes),
        editedFields: [...editedFields],
        version: { increment: 1 },
      },
    });

    if (changedFields.length || hasNewShipment) {
      await AuditService.record({
        user: actor,
        entityType: "DECLARATION",
        entityId: id,
        declarationId: id,
        action: "updated",
        changes: { ...shipment.changes, ...changes },
      });
    }
  }, { portId: data.shipment?.portId });

  return DeclarationService.detail({ id, user });
};

const DeclarationReviewService = { update };

export default DeclarationReviewService;
