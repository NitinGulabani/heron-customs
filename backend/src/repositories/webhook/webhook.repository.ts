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

// Never the payload or anything of the webhook, such as its secret
const deliverySelectQuery = {
  event: true,
  status: true,
  attempts: true,
  responseCode: true,
  lastError: true,
  createdAt: true,
} satisfies Prisma.WebhookDeliverySelect;

const findLastDelivery = async (webhookId: number) => {
  return WebhookDelivery.findFirst({
    where: { webhookId },
    select: deliverySelectQuery,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
};

type DeliveryPageParams = { webhookId: number; page: number; limit: number };

// Check that the webhook belongs to the organisation first. The ids come
// first, because the index answers that without reading the payloads.
const findDeliveries = async ({ webhookId, page, limit }: DeliveryPageParams) => {
  const total = await WebhookDelivery.count({ where: { webhookId } });
  const orderBy: Prisma.WebhookDeliveryOrderByWithRelationInput[] = [
    { createdAt: "desc" },
    { id: "desc" },
  ];
  const ids = await WebhookDelivery.findMany({
    where: { webhookId },
    select: { id: true },
    orderBy,
    skip: (page - 1) * limit,
    take: limit,
  });

  const data = await WebhookDelivery.findMany({
    where: { webhookId, id: { in: ids.map(({ id }) => id) } },
    select: { id: true, ...deliverySelectQuery },
    orderBy,
  });
  return { data, total, page, limit };
};

const findDeliveryById = async (id: number, organisationId: number) => {
  return WebhookDelivery.findFirst({
    where: { id, webhook: { organisationId } },
    select: {
      id: true,
      webhookId: true,
      event: true,
      payload: true,
      webhook: { select: { isActive: true } },
    },
  });
};

// Every delivery of one event to one webhook has the same id in its payload
const countWaiting = async (webhookId: number, eventId: string) => {
  return WebhookDelivery.count({
    where: { webhookId, status: "PENDING", payload: { path: "$.id", equals: eventId } },
  });
};

const createDelivery = async (data: Prisma.WebhookDeliveryUncheckedCreateInput) => {
  return WebhookDelivery.create({ data, select: { id: true, ...deliverySelectQuery } });
};

const WebhookRepository = {
  create: createWebhook,
  find: findWebhooks,
  findById: findWebhookById,
  count: countWebhooks,
  update: updateWebhook,
  remove: removeWebhook,
  findLastDelivery,
  findDeliveries,
  findDeliveryById,
  countWaiting,
  createDelivery,
};

export default WebhookRepository;
