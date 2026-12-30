import { CreateContext, UpdateContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import apiKeyMessages from "@/messages/api-key";
import { CreateApiKeyDto } from "@/schemas/api-key";
import { ApiKeyService } from "@/services/api-key";

const create = async ({ data, user, res }: CreateContext<CreateApiKeyDto>) => {
  const result = await ApiKeyService.create({ data, user });
  res.set("Cache-Control", "no-store");

  return response({ data: result, message: apiKeyMessages.create, status: 201 });
};

const list = async ({ user }: RequestContext) => {
  const result = await ApiKeyService.list({ user });

  return response({ data: result, message: apiKeyMessages.list });
};

const revoke = async ({ params, user }: UpdateContext) => {
  const result = await ApiKeyService.revoke({ id: params.id, user });

  return response({ data: result, message: apiKeyMessages.revoke });
};

const ApiKeyController = { create, list, revoke };

export default ApiKeyController;
