import { Readable } from "node:stream";
import type { Prisma } from "@/generated/prisma/client";
import logger from "@/config/log";
import { Conflict, NotFound } from "@/exceptions";
import { CSV_START, toCsvRow } from "@/lib/csv";
import { requireUser } from "@/lib/helper/user.helper";
import exportMessages from "@/messages/export";
import { queueExport } from "@/queue";
import { ExportRepository } from "@/repositories/export";
import { DeclarationFiltersDto, filtersSchema } from "@/schemas/declaration";
import { filteredDeclarations } from "@/services/declaration/visibility";
import { getFileStream, putStream } from "@/storage";
import { BaseType } from "@/types/api/service";
import { columnsFor } from "./columns";

const exportRepo = ExportRepository;

const BATCH_SIZE = 1000;
const MAX_UNFINISHED = 3;
const SHOWN = 5;
const SWEEP_SIZE = 100;

const day = (date?: Date) => date?.toISOString().slice(0, 10);

// Saved the way that the page sends them, so the worker can check them again
const toJson = (filters: DeclarationFiltersDto): Prisma.InputJsonObject => {
  const { status, brokerId, importerId, portId, arrivalFrom, arrivalTo } = filters;
  return {
    status,
    brokerId,
    importerId,
    portId,
    arrivalFrom: day(arrivalFrom),
    arrivalTo: day(arrivalTo),
  };
};

const create = async ({ data, user }: BaseType & { data: DeclarationFiltersDto }) => {
  const actor = requireUser(user);
  const { id: userId, organisationId, role } = actor;

  if ((await exportRepo.countUnfinished(actor)) >= MAX_UNFINISHED) {
    throw new Conflict(exportMessages.tooMany(MAX_UNFINISHED));
  }

  const saved = await exportRepo.create({ organisationId, userId, role, filters: toJson(data) });

  // The export is saved, and the worker finds it later if the queue is unavailable
  await queueExport(saved.id).catch((error) =>
    logger.error(`Could not queue export ${saved.id}`, error),
  );

  return saved;
};

const list = async ({ user }: BaseType) => {
  return exportRepo.findOwn(requireUser(user), SHOWN);
};

const file = async ({ id, user }: BaseType & { id: number }) => {
  const saved = await exportRepo.findOwnById(id, requireUser(user));
  if (!saved) throw new NotFound(exportMessages.notFound);
  if (saved.status !== "DONE" || !saved.fileKey) throw new Conflict(exportMessages.notReady);

  const content = await getFileStream(saved.fileKey);
  if (!content) throw new NotFound(exportMessages.notFound);

  return { ...content, fileName: `declarations-${day(saved.createdAt)}-${id}.csv` };
};

const fail = async (id: number) => {
  await exportRepo.updateUnfinished(id, { status: "FAILED", completedAt: new Date() });
};

// Runs in the worker. A repeated job writes the same file again, and does
// nothing when the export is finished.
const build = async (id: number, batchSize = BATCH_SIZE) => {
  const saved = await exportRepo.findToBuild(id);
  if (!saved) return;

  // What they may see now decides, not what they could see when they asked
  const { user, organisation, organisationId } = saved;
  if (!user.isActive || user.role !== saved.role) return fail(id);

  const condition = filteredDeclarations(user, filtersSchema.parse(saved.filters));
  const columns = columnsFor(organisation.timezone);
  await exportRepo.updateUnfinished(id, { status: "PROCESSING", rowCount: 0 });

  let rowCount = 0;

  const rows = async function* () {
    yield CSV_START + toCsvRow(columns.map(([title]) => title));

    let beforeId: number | undefined;
    do {
      const batch = await exportRepo.findBatch({ condition, beforeId, take: batchSize });
      if (batch.length) {
        yield batch.map((row) => toCsvRow(columns.map(([, value]) => value(row)))).join("");
        rowCount += batch.length;
        await exportRepo.updateUnfinished(id, { rowCount });
      }
      beforeId = batch.length === batchSize ? batch.at(-1)?.id : undefined;
    } while (beforeId);
  };

  // The same key every time, so that a second try leaves no extra file
  const fileKey = `${organisationId}/exports/${id}.csv`;
  await putStream(fileKey, Readable.from(rows(), { objectMode: false }), "text/csv; charset=utf-8");
  await exportRepo.updateUnfinished(id, {
    status: "DONE",
    fileKey,
    rowCount,
    completedAt: new Date(),
  });
};

// Finds exports whose job was never queued or was lost. The queue ignores an
// export that already has a job.
const queueUnfinished = async () => {
  const unfinished = await exportRepo.findUnfinished(SWEEP_SIZE);
  for (const { id } of unfinished) await queueExport(id);

  return unfinished.length;
};

const ExportService = { create, list, file, build, fail, queueUnfinished };

export default ExportService;
