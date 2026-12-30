import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import logger from "@/config/log";
import { requireUser } from "@/lib/helper/user.helper";
import { NotFound, Validation } from "@/exceptions";
import { calculateDeadline } from "@/lib/datetime";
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
import { CreateDeclarationDto } from "@/schemas/declaration";
import { AuditService } from "@/services/audit";
import { getFile, putFile, removeFile } from "@/storage";
import { BaseType, ListType } from "@/types/api/service";
import { visibleDeclarations } from "./visibility";

const declarationRepo = DeclarationRepository;

type UploadedInvoice = { buffer: Buffer; originalname: string };

type CreateDeclarationType = BaseType & {
  data: CreateDeclarationDto;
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

  return entries.map(({ changes, user, ...entry }) => ({
    ...entry,
    status: entry.action === "created" ? "RECEIVED" : newValue(changes, "status"),
    comment: newValue(changes, "comment"),
    approver: newValue(changes, "approver"),
    userName: user?.name ?? null,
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

  return { ...declaration, history: await statusHistory(actor.organisationId, id) };
};

const create = async ({ data, file, user }: CreateDeclarationType) => {
  const actor = requireUser(user);
  const { organisationId } = actor;
  const { importerId, portId, arrivalDate } = data;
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

  return detail({ id, user });
};

const list = async ({ query = {}, user }: ListType) => {
  return declarationRepo.find({
    condition: visibleDeclarations(requireUser(user)),
    query,
  });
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

const DeclarationService = { create, list, detail, file };

export default DeclarationService;
