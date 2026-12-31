import { CreateContext, DetailContext, ListContext, UpdateContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import webhookMessages from "@/messages/webhook";
import { CreateWebhookDto, WebhookStatusDto } from "@/schemas/webhook";
import { WebhookDeliveryService, WebhookService } from "@/services/webhook";

const create = async ({ data, user, res }: CreateContext<CreateWebhookDto>) => {
  const result = await WebhookService.create({ data, user });
  res.set("Cache-Control", "no-store");

  return response({ data: result, message: webhookMessages.create, status: 201 });
};

const list = async ({ user }: RequestContext) => {
  const result = await WebhookService.list({ user });

  return response({ data: result, message: webhookMessages.list });
};

const deliveries = async ({ params, query, user }: DetailContext & ListContext) => {
  const { data, total, page, limit } = await WebhookService.deliveries({
    id: params.id,
    query,
    user,
  });

  return response({ data, total, page, limit, message: webhookMessages.deliveries });
};

const resend = async ({ params, user }: DetailContext) => {
  const result = await WebhookService.resend({ id: params.id, user });
  // Only after the delivery is saved, or the worker would not find it
  await WebhookDeliveryService.queue([result.id]);

  return response({ data: result, message: webhookMessages.resend, status: 201 });
};

const status = async ({ params, data, user }: UpdateContext<WebhookStatusDto>) => {
  const { isActive } = data;
  const result = await WebhookService.updateStatus({ id: params.id, isActive, user });

  return response({
    data: result,
    message: isActive ? webhookMessages.turnedOn : webhookMessages.turnedOff,
  });
};

const remove = async ({ params, user }: DetailContext) => {
  const result = await WebhookService.remove({ id: params.id, user });

  return response({ data: result, message: webhookMessages.remove });
};

const WebhookController = { create, list, deliveries, resend, status, remove };

export default WebhookController;
