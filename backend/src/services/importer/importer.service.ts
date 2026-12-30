import { requireUser } from "@/lib/helper/user.helper";
import { NotFound } from "@/exceptions";
import importerMessages from "@/messages/importer";
import { Importer } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { ImporterRepository, importerSelectQuery } from "@/repositories/importer";
import { CreateImporterDto, UpdateImporterDto } from "@/schemas/importer";
import { AuditService, Changes } from "@/services/audit";
import { AuthUser } from "@/types/auth";
import { BaseType, ListType } from "@/types/api/service";

const importerRepo = ImporterRepository;

// The audit log says that the number changed, but never what it was
const HIDDEN = "[hidden]";

const selectFor = (user: AuthUser) => ({
  ...importerSelectQuery,
  ...(user.role === "ADMIN" ? { taxNumber: true } : {}),
});

const create = async ({ data, user }: BaseType & { data: CreateImporterDto }) => {
  const actor = requireUser(user);

  return transaction(async () => {
    const importer = await importerRepo.create({
      data: {
        organisationId: actor.organisationId,
        name: data.name,
        country: data.country,
        taxNumber: data.taxNumber,
      },
      select: selectFor(actor),
    });

    await AuditService.record({
      user: actor,
      entityType: "IMPORTER",
      entityId: importer.id,
      action: "created",
      changes: { name: [null, data.name], country: [null, data.country] },
    });
    await AuditService.record({
      user: actor,
      entityType: "IMPORTER_TAX_NUMBER",
      entityId: importer.id,
      action: "created",
      changes: { taxNumber: [null, HIDDEN] },
    });

    return importer;
  });
};

const list = async ({ query = {}, user }: ListType) => {
  const actor = requireUser(user);

  return importerRepo.find({
    condition: { organisationId: actor.organisationId },
    query,
    search: ["name"],
    select: selectFor(actor),
  });
};

const options = async ({ user }: BaseType) => {
  return importerRepo.findOptions(requireUser(user).organisationId);
};

const detail = async ({ id, user }: BaseType & { id: number }) => {
  const actor = requireUser(user);

  const importer = await importerRepo.findById({
    id,
    condition: { organisationId: actor.organisationId },
    select: selectFor(actor),
  });

  if (!importer) {
    throw new NotFound(importerMessages.notFound);
  }

  return importer;
};

const update = async ({
  id,
  data,
  user,
}: BaseType & { id: number; data: UpdateImporterDto }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  return transaction(async () => {
    await lockRow({ table: "importers", id, organisationId, mode: "update" });

    const current = await Importer.findFirst({ where: { id, organisationId } });

    if (!current) {
      throw new NotFound(importerMessages.notFound);
    }

    const changes: Changes = {};
    if (data.name !== current.name) changes.name = [current.name, data.name];
    if (data.country !== current.country) changes.country = [current.country, data.country];

    const taxNumber = data.taxNumber || current.taxNumber;

    const importer = await importerRepo.update({
      id,
      condition: { organisationId },
      data: { name: data.name, country: data.country, taxNumber },
      select: selectFor(actor),
    });

    if (Object.keys(changes).length) {
      await AuditService.record({
        user: actor,
        entityType: "IMPORTER",
        entityId: id,
        action: "updated",
        changes,
      });
    }

    if (taxNumber !== current.taxNumber) {
      await AuditService.record({
        user: actor,
        entityType: "IMPORTER_TAX_NUMBER",
        entityId: id,
        action: "updated",
        changes: { taxNumber: [HIDDEN, HIDDEN] },
      });
    }

    return importer;
  });
};

const ImporterService = { create, list, options, detail, update };

export default ImporterService;
