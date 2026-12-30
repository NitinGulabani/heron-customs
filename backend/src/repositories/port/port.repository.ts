import { QueryType } from "@/enums/database";
import { create, find, findById, update } from "@/providers/database";
import { CreateParams, FindByIdParams, FindParams, UpdateParams } from "@/types/api/repository";
import { Port } from "@/models";
import { PageResult } from "@/types/user";
import { PortType } from "./type";

const createPort = async ({ data }: CreateParams) => {
  return create({ model: Port, data }) as Promise<PortType>;
};

const findPorts = async ({ condition, query }: FindParams) => {
  return find({
    model: Port,
    condition,
    query,
    sort: { name: "asc" },
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<PortType>>;
};

const findPortById = async ({ id, condition }: FindByIdParams) => {
  return findById<PortType | null>({ model: Port, id, condition });
};

const findPortOptions = async (organisationId: number) => {
  return Port.findMany({
    where: { organisationId, isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
};

// Only the ports that a new declaration can use
const findPublicPage = async (
  organisationId: number,
  { afterId, take }: { afterId?: number; take: number },
) => {
  return Port.findMany({
    where: { organisationId, isActive: true, id: { gt: afterId } },
    select: { id: true, name: true, timezone: true, cutOffTime: true },
    orderBy: { id: "asc" },
    take,
  });
};

const updatePort = async ({ id, condition, data }: UpdateParams) => {
  return update({
    model: Port,
    condition: { ...condition, id },
    data,
    prevent: false, // a port in use can be turned off for new declarations
  }) as Promise<PortType>;
};

const PortRepository = {
  create: createPort,
  find: findPorts,
  findById: findPortById,
  findOptions: findPortOptions,
  findPublicPage,
  update: updatePort,
};

export default PortRepository;
