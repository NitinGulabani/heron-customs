import { QueryType } from "@/enums/database";
import { create, find, findById, update } from "@/providers/database";
import { CreateParams, FindByIdParams, FindParams, UpdateParams } from "@/types/api/repository";
import { Importer } from "@/models";
import { PageResult } from "@/types/user";
import { ImporterType } from "./type";
import { importerSelectQuery } from "./query";

// Every method leaves out taxNumber unless the caller selects it

const createImporter = async ({
  data,
  select = importerSelectQuery,
}: CreateParams) => {
  return create({ model: Importer, data, select }) as Promise<ImporterType>;
};

const findImporters = async ({
  condition,
  query,
  search,
  select = importerSelectQuery,
}: FindParams) => {
  return find({
    model: Importer,
    condition,
    query,
    search,
    select,
    sort: [{ name: "asc" }, { id: "asc" }],
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<ImporterType>>;
};

const findImporterById = async ({
  id,
  condition,
  select = importerSelectQuery,
}: FindByIdParams) => {
  return findById<ImporterType | null>({ model: Importer, id, condition, select });
};

const findImporterOptions = async (organisationId: number) => {
  return Importer.findMany({
    where: { organisationId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
};

const findPublicPage = async (
  organisationId: number,
  { afterId, take }: { afterId?: number; take: number },
) => {
  return Importer.findMany({
    where: { organisationId, id: { gt: afterId } },
    select: { id: true, name: true, country: true },
    orderBy: { id: "asc" },
    take,
  });
};

const updateImporter = async ({
  id,
  condition,
  data,
  select = importerSelectQuery,
}: UpdateParams) => {
  return update({
    model: Importer,
    condition: { ...condition, id },
    data,
    select,
  }) as Promise<ImporterType>;
};

const ImporterRepository = {
  create: createImporter,
  find: findImporters,
  findById: findImporterById,
  findOptions: findImporterOptions,
  findPublicPage,
  update: updateImporter,
};

export default ImporterRepository;
