import { NotFound, Unauthorized } from "@/exceptions";
import { generateToken, hashToken } from "@/lib/generator";
import { requireUser } from "@/lib/helper/user.helper";
import apiKeyMessages from "@/messages/api-key";
import { transaction } from "@/providers/database";
import { ApiKeyRepository } from "@/repositories/api-key";
import { CreateApiKeyDto } from "@/schemas/api-key";
import { AuditService } from "@/services/audit";
import { BaseType } from "@/types/api/service";
import type { PartnerKey } from "@/types/auth";

const apiKeyRepo = ApiKeyRepository;

const KEY_START = "hrn_"; // makes a leaked key easy to recognise
const PREFIX_LENGTH = 12;

// The only time that the key itself is returned
const create = async ({ data, user }: BaseType & { data: CreateApiKeyDto }) => {
  const actor = requireUser(user);
  const { name, access } = data;
  const key = `${KEY_START}${generateToken()}`;
  const prefix = key.slice(0, PREFIX_LENGTH);

  return transaction(async () => {
    const apiKey = await apiKeyRepo.create({
      organisationId: actor.organisationId,
      name,
      access,
      prefix,
      keyHash: hashToken(key),
    });

    await AuditService.record({
      user: actor,
      entityType: "API_KEY",
      entityId: apiKey.id,
      action: "created",
      changes: { name: [null, name], access: [null, access], prefix: [null, prefix] },
    });

    return { ...apiKey, key };
  });
};

const list = async ({ user }: BaseType) => {
  return apiKeyRepo.find(requireUser(user).organisationId);
};

// Revoking a key again changes nothing
const revoke = async ({ id, user }: BaseType & { id: number }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  return transaction(async () => {
    const revokedAt = new Date();

    if (await apiKeyRepo.revoke(id, organisationId, revokedAt)) {
      await AuditService.record({
        user: actor,
        entityType: "API_KEY",
        entityId: id,
        action: "revoked",
        changes: { revokedAt: [null, revokedAt.toISOString()] },
      });
    }

    const apiKey = await apiKeyRepo.findById(id, organisationId);
    if (!apiKey) throw new NotFound(apiKeyMessages.notFound);
    return apiKey;
  });
};

const authenticate = async (key: string): Promise<PartnerKey> => {
  const apiKey = await apiKeyRepo.findActive(hashToken(key));
  if (!apiKey) throw new Unauthorized(apiKeyMessages.invalid);
  return apiKey;
};

const ApiKeyService = { create, list, revoke, authenticate };

export default ApiKeyService;
