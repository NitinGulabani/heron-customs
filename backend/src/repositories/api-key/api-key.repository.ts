import { Prisma } from "@/generated/prisma/client";
import { ApiKey } from "@/models";

// The hash never leaves the server
const apiKeySelectQuery = {
  id: true,
  name: true,
  prefix: true,
  access: true,
  createdAt: true,
  revokedAt: true,
} satisfies Prisma.ApiKeySelect;

const createApiKey = async (data: Prisma.ApiKeyUncheckedCreateInput) => {
  return ApiKey.create({ data, select: apiKeySelectQuery });
};

const findApiKeys = async (organisationId: number) => {
  return ApiKey.findMany({
    where: { organisationId },
    select: apiKeySelectQuery,
    orderBy: { id: "desc" },
  });
};

const findApiKeyById = async (id: number, organisationId: number) => {
  return ApiKey.findFirst({ where: { id, organisationId }, select: apiKeySelectQuery });
};

const findActiveApiKey = async (keyHash: string) => {
  return ApiKey.findFirst({
    where: { keyHash, revokedAt: null },
    select: { id: true, organisationId: true, name: true, access: true },
  });
};

// False when it does not exist or was revoked before
const revokeApiKey = async (id: number, organisationId: number, revokedAt: Date) => {
  const { count } = await ApiKey.updateMany({
    where: { id, organisationId, revokedAt: null },
    data: { revokedAt },
  });
  return count > 0;
};

const ApiKeyRepository = {
  create: createApiKey,
  find: findApiKeys,
  findById: findApiKeyById,
  findActive: findActiveApiKey,
  revoke: revokeApiKey,
};

export default ApiKeyRepository;
