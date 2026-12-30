import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import logger from "@/config/log";
import { requireUser } from "@/lib/helper/user.helper";
import { NotFound, Validation } from "@/exceptions";
import { calculateDeadline, getDeadlineMark } from "@/lib/datetime";
import { isPdf } from "@/lib/file";
import declarationMessages from "@/messages/declaration";
import importerMessages from "@/messages/importer";
import portMessages from "@/messages/port";
import { lockRow, transaction } from "@/providers/database";
import { queueInvoiceReading } from "@/queue";
import { DeclarationRepository } from "@/repositories/declaration";
import { ImporterRepository } from "@/repositories/importer";
import { OrganisationRepository } from "@/repositories/organisation";
import { PortRepository } from "@/repositories/port";
import { CreateDeclarationDto, ListDeclarationsDto } from "@/schemas/declaration";
import { Importer, Port, User } from "@/models";
import { AuditActor, AuditService } from "@/services/audit";
import { publishLive } from "@/services/live";
import { getFile, putFile, removeFile } from "@/storage";
import { BaseType } from "@/types/api/service";
import { reviewedBy, visibleDeclarations } from "./visibility";

const declarationRepo = DeclarationRepository;

type UploadedInvoice = { buffer: Buffer; originalname: string };

type CreateDeclarationType = {
  data: CreateDeclarationDto & { externalReference?: string };
  actor: AuditActor; // an Admin or Declarant, or an API key
  file?: UploadedInvoice;
};

const cleanFileName = (name: string) => {
  const base = name.split(/[\\/]/).pop() ?? "";
  // Split by character, so that shortening never cuts one in half
  const characters = [...base.replace(/\p{Cc}/gu, "").trim()];
  return characters.slice(-255).join("") || "invoice.pdf";
};

// [old, new] in the audit log
const newValue = (changes: Prisma.JsonValue, field: string) => {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return null;
  const change = changes[field];
  return Array.isArray(change) && typeof change[1] === "string" ? change[1] : null;
};

const statusHistory = async (organisationId: number, id: number) => {
  const entries = await declarationRepo.findStatusHistory(organisationId, id);

  return entries.map(({ changes, user, apiKey, ...entry }) => ({
    ...entry,
    status: entry.action === "created" ? "RECEIVED" : newValue(changes, "status"),
    comment: newValue(changes, "comment") ?? newValue(changes, "holdReason"),
    reference: newValue(changes, "lodgementNumber") ?? newValue(changes, "clearanceReference"),
    approver: newValue(changes, "approver"),
    userName: user?.name ?? (apiKey ? `API key ${apiKey.name}` : null),
  }));
};

const detail = async ({ id, user }: BaseType & { id: number }) => {
  const actor = requireUser(user);
  const declaration = await declarationRepo.findById({
    id,
    condition: visibleDeclarations(actor),
  });

  if (!declaration) {
    throw new NotFound(declarationMessages.notFound);
  }

  return {
    ...declaration,
    mark: getDeadlineMark(declaration),
    history: await statusHistory(actor.organisationId, id),
  };
};

// Returns the id. The caller has already checked that the actor may do this.
const create = async ({ data, file, actor }: CreateDeclarationType) => {
  const { organisationId } = actor;
  const { importerId, portId, arrivalDate, externalReference } = data;
  const condition = { organisationId };

  if (!file) {
    throw new Validation({ file: declarationMessages.file.required });
  }

  if (!isPdf(file.buffer)) {
    throw new Validation({ file: declarationMessages.file.notPdf });
  }

  if (!(await ImporterRepository.findById({ id: importerId, condition }))) {
    throw new NotFound(importerMessages.notFound);
  }

  const port = await PortRepository.findById({ id: portId, condition });

  if (!port) {
    throw new NotFound(portMessages.notFound);
  }

  if (!port.isActive) {
    throw new Validation({ portId: portMessages.inactive });
  }

  const fileKey = `${organisationId}/invoices/${randomUUID()}.pdf`;
  const fileName = cleanFileName(file.originalname);

  await putFile(fileKey, file.buffer, "application/pdf");

  let id: number;

  try {
    id = await transaction(async () => {
      // The port and lead days must not change until the deadline is saved
      await lockRow({
        table: "organisations",
        id: organisationId,
        organisationId,
        mode: "share",
      });
      await lockRow({ table: "ports", id: portId, organisationId, mode: "share" });

      const { lodgementLeadDays } =
        await OrganisationRepository.findSettings(organisationId);
      const lockedPort = await PortRepository.findById({ id: portId, condition });

      if (!lockedPort) {
        throw new NotFound(portMessages.notFound);
      }

      const declaration = await declarationRepo.create({
        organisationId,
        importerId,
        portId,
        arrivalDate,
        externalReference,
        fileKey,
        fileName,
        deadlineAt: calculateDeadline({
          arrivalDate,
          timezone: lockedPort.timezone,
          cutOffTime: lockedPort.cutOffTime,
          leadDays: lodgementLeadDays,
        }),
      });

      await AuditService.record({
        user: actor,
        entityType: "DECLARATION",
        entityId: declaration.id,
        declarationId: declaration.id,
        action: "created",
        changes: {
          fileName: [null, fileName],
          importerId: [null, importerId],
          portId: [null, portId],
          arrivalDate: [null, arrivalDate.toISOString().slice(0, 10)],
          ...(externalReference ? { externalReference: [null, externalReference] } : {}),
        },
      });

      return declaration.id;
    });
  } catch (error) {
    await removeFile(fileKey).catch((cause) =>
      logger.error("Could not remove an unused invoice", cause),
    );
    throw error;
  }

  // The declaration is saved, and stays PENDING if the queue is unavailable
  await queueInvoiceReading(id).catch((cause) =>
    logger.error(`Could not queue invoice reading for declaration ${id}`, cause),
  );
  // No Broker sees a declaration before it is submitted
  await publishLive({ type: "changed", organisationId, declarationId: id, brokerIds: [] });

  return id;
};

const list = async ({ query, user }: BaseType & { query: ListDeclarationsDto }) => {
  const { status, brokerId, importerId, portId, arrivalFrom, arrivalTo, ...params } = query;

  const { data, ...page } = await declarationRepo.find({
    // Filters are added to what the user may see, so they can only narrow it
    condition: {
      AND: [
        visibleDeclarations(requireUser(user)),
        {
          status,
          importerId,
          portId,
          arrivalDate: { gte: arrivalFrom, lte: arrivalTo },
        },
        ...(brokerId ? [reviewedBy(brokerId)] : []),
      ],
    },
    ...params,
  });

  return {
    ...page,
    data: data.map((declaration) => ({ ...declaration, mark: getDeadlineMark(declaration) })),
  };
};

// What the list can be filtered by. Brokers only get the importers and ports
// of declarations that they can see.
const filters = async ({ user }: BaseType) => {
  const actor = requireUser(user);
  const { organisationId } = actor;
  const isBroker = actor.role === "BROKER";
  const options = {
    where: {
      organisationId,
      ...(isBroker ? { declarations: { some: visibleDeclarations(actor) } } : {}),
    },
    select: { id: true, name: true },
    orderBy: { name: "asc" as const },
  };

  const [importers, ports, brokers] = await Promise.all([
    Importer.findMany(options),
    Port.findMany(options),
    isBroker
      ? []
      : User.findMany({
          where: { organisationId, role: "BROKER" },
          select: { id: true, name: true },
          orderBy: [{ name: "asc" }, { id: "asc" }],
        }),
  ]);

  return { importers, ports, brokers };
};

const file = async ({ id, user }: BaseType & { id: number }) => {
  const declaration = await declarationRepo.findFile({
    id,
    condition: visibleDeclarations(requireUser(user)),
  });

  if (!declaration) {
    throw new NotFound(declarationMessages.notFound);
  }

  const content = await getFile(declaration.fileKey);

  if (!content) {
    throw new NotFound(declarationMessages.file.notFound);
  }

  return { content, fileName: declaration.fileName };
};

const DeclarationService = { create, list, filters, detail, file };

export default DeclarationService;
export type { UploadedInvoice };
