import type { Prisma } from "@/generated/prisma/client";
import { Webhook, WebhookDelivery } from "@/models";

// The secret is only shown when the webhook is created
const webhookSelectQuery = {
  id: true,
  url: true,
  events: true,
  isActive: true,
  createdAt: true,
} satisfies Prisma.WebhookSelect;

const createWebhook = async (data: Prisma.WebhookUncheckedCreateInput) => {
  return Webhook.create({ data, select: webhookSelectQuery });
};

const findWebhooks = async (organisationId: number) => {
  return Webhook.findMany({
    where: { organisationId },
    select: webhookSelectQuery,
    orderBy: { id: "desc" },
  });
};

const findWebhookById = async (id: number, organisationId: number) => {
  return Webhook.findFirst({ where: { id, organisationId }, select: webhookSelectQuery });
};

const countWebhooks = async (organisationId: number) => {
  return Webhook.count({ where: { organisationId } });
};

const updateWebhook = async (id: number, data: Prisma.WebhookUpdateInput) => {
  return Webhook.update({ where: { id }, data, select: webhookSelectQuery });
};

// Its deliveries go with it
const removeWebhook = async (id: number) => {
  await Webhook.delete({ where: { id } });
};

const findLastDelivery = async (webhookId: number) => {
  return WebhookDelivery.findFirst({
    where: { webhookId },
    select: {
      event: true,
      status: true,
      attempts: true,
      responseCode: true,
      lastError: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
};

const WebhookRepository = {
  create: createWebhook,
  find: findWebhooks,
  findById: findWebhookById,
  count: countWebhooks,
  update: updateWebhook,
  remove: removeWebhook,
  findLastDelivery,
};

export default WebhookRepository;
