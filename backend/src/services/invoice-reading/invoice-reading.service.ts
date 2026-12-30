import type { Prisma } from "@/generated/prisma/client";
import { Invoice, readInvoice, UnreadableInvoice } from "@/lib/invoice";
import { Declaration, GoodsLine } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { queueInvoiceReading } from "@/queue";
import { AuditService, Changes } from "@/services/audit";
import { isEditable, toConfidence, toEditedFields } from "@/services/declaration/editing";
import { getFile } from "@/storage";

const SWEEP_SIZE = 500;
const MOVED_ON = "The declaration was already sent for review, so its invoice was not read";

type LockedDeclaration = Prisma.DeclarationGetPayload<{
  include: { _count: { select: { lines: true } } };
}>;

// Runs the change while nobody else can change the declaration. Skips
// declarations that are gone or already read, so a repeated job does nothing.
const whileUnread = async <T>(
  id: number,
  change: (declaration: LockedDeclaration) => Promise<T>,
): Promise<T | null> => {
  const owner = await Declaration.findUnique({ where: { id }, select: { organisationId: true } });
  if (!owner) return null;
  const { organisationId } = owner;

  return transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "share" });
      await lockRow({ table: "declarations", id, organisationId, mode: "update" });

      const declaration = await Declaration.findUniqueOrThrow({
        where: { id },
        include: { _count: { select: { lines: true } } },
      });
      const isUnread = ["PENDING", "PROCESSING"].includes(declaration.readingStatus);

      return isUnread ? change(declaration) : null;
    },
    { timeout: 30_000 },
  );
};

const fail = async (id: number, reason: string) => {
  await whileUnread(id, async ({ organisationId }) => {
    await Declaration.update({
      where: { id },
      data: { readingStatus: "FAILED", readingError: reason, version: { increment: 1 } },
    });
    await AuditService.record({
      user: { organisationId },
      entityType: "DECLARATION",
      entityId: id,
      declarationId: id,
      action: "invoice_reading_failed",
      changes: { readingError: [null, reason] },
    });
  });
};

// Returns the file to read, or null when there is nothing to do
const start = async (id: number) => {
  return whileUnread(id, async ({ fileKey, readingStatus }) => {
    if (readingStatus === "PENDING") {
      await Declaration.update({
        where: { id },
        data: { readingStatus: "PROCESSING", readingError: null, version: { increment: 1 } },
      });
    }
    return fileKey;
  });
};

const save = async (id: number, { values, confidence, lines }: Invoice) => {
  return whileUnread(id, async (declaration) => {
    const { organisationId } = declaration;

    if (!isEditable(declaration.status)) {
      await fail(id, MOVED_ON);
      return;
    }

    // What a user has corrected stays, even when they emptied it
    const edited = new Set(toEditedFields(declaration.editedFields));
    // The unit belongs to the printed gross weight, which the user replaced
    if (edited.has("grossWeightKg")) edited.add("grossWeightUnit");
    const isFree = ([field]: [string, unknown]) => !edited.has(field);

    const read = Object.fromEntries(Object.entries(values).filter(isFree));
    const { invoiceDate, ...others } = read;
    const changes: Changes = Object.fromEntries(
      Object.entries(read).map(([field, value]) => [field, [null, value]]),
    );

    const canAddLines = !edited.has("lines") && declaration._count.lines === 0;
    if (canAddLines && lines.length) {
      await GoodsLine.createMany({
        data: lines.map((line, index) => ({
          ...line,
          organisationId,
          declarationId: id,
          position: index + 1,
        })),
      });
      changes.lines = [null, lines.length];
    }

    await Declaration.update({
      where: { id },
      data: {
        ...others,
        ...(invoiceDate ? { invoiceDate: new Date(`${invoiceDate}T00:00:00.000Z`) } : {}),
        confidence: {
          ...toConfidence(declaration.confidence),
          ...Object.fromEntries(Object.entries(confidence).filter(isFree)),
        },
        readingStatus: "DONE",
        readingError: null,
        version: { increment: 1 },
      },
    });
    await AuditService.record({
      user: { organisationId },
      entityType: "DECLARATION",
      entityId: id,
      declarationId: id,
      action: "invoice_read",
      changes,
    });
  });
};

// Problems with the file are saved as the reason. Other errors, such as
// storage being down, are thrown so that the queue tries again.
const read = async (id: number) => {
  const fileKey = await start(id);
  if (!fileKey) return;

  const file = await getFile(fileKey);
  if (!file) return fail(id, "The invoice file is missing from storage");

  try {
    await save(id, await readInvoice(file));
  } catch (error) {
    if (!(error instanceof UnreadableInvoice)) throw error;
    await fail(id, error.message);
  }
};

// Finds invoices whose job was never queued or was lost. The queue ignores
// a declaration that already has a job.
const queueUnread = async () => {
  const unread = await Declaration.findMany({
    where: { readingStatus: { in: ["PENDING", "PROCESSING"] } },
    select: { id: true },
    orderBy: { id: "asc" },
    take: SWEEP_SIZE,
  });

  for (const { id } of unread) {
    await queueInvoiceReading(id);
  }

  return unread.length;
};

const InvoiceReadingService = { read, fail, queueUnread };

export default InvoiceReadingService;
