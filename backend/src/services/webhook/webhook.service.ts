import { lookup } from "node:dns/promises";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { Conflict, NotFound, Validation } from "@/exceptions";
import { requireUser } from "@/lib/helper/user.helper";
import { hostOf, isPublicAddress } from "@/lib/webhook";
import webhookMessages from "@/messages/webhook";
import { lockRow, transaction } from "@/providers/database";
import { WebhookRepository } from "@/repositories/webhook";
import { CreateWebhookDto, WebhookStatusDto } from "@/schemas/webhook";
import { BaseType, ListType } from "@/types/api/service";
import { createSecret, lockSecret } from "./secret";

const webhookRepo = WebhookRepository;

// Every change of a declaration saves an event for each of them
const LIMIT = 10;
const LOOKUP_TIMEOUT = 3000;

// Changes of declarations hold a shared lock on the organisation while they
// save events, so a webhook cannot disappear in between
const changeWebhooks = async <T>(organisationId: number, change: () => Promise<T>) => {
  return transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "update" });
      return change();
    },
    { timeout: 30_000 },
  );
};

const findOwn = async (id: number, organisationId: number) => {
  const webhook = await webhookRepo.findById(id, organisationId);
  if (!webhook) throw new NotFound(webhookMessages.notFound);
  return webhook;
};

// Tells the Admin at once when a name leads to a private address. A name that
// cannot be found now is accepted: every address is checked again on sending.
const checkAddress = async (url: string) => {
  const timeout = new Promise<[]>((resolve) => {
    setTimeout(() => resolve([]), LOOKUP_TIMEOUT).unref();
  });
  const found = lookup(hostOf(new URL(url)), { all: true }).catch(() => []);
  const addresses = await Promise.race([found, timeout]);

  if (addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new Validation({ url: webhookMessages.url.private });
  }
};

// The only time that the secret is returned
const create = async ({ data, user }: BaseType & { data: CreateWebhookDto }) => {
  const { organisationId } = requireUser(user);
  const { url, events } = data;
  await checkAddress(url);

  const secret = createSecret();
  const webhook = await changeWebhooks(organisationId, async () => {
    if ((await webhookRepo.count(organisationId)) >= LIMIT) {
      throw new Conflict(webhookMessages.tooMany(LIMIT));
    }
    return webhookRepo.create({ organisationId, url, events, secret: lockSecret(secret) });
  });

  return { ...webhook, lastDelivery: null, secret };
};

const list = async ({ user }: BaseType) => {
  const webhooks = await webhookRepo.find(requireUser(user).organisationId);

  return Promise.all(
    webhooks.map(async (webhook) => ({
      ...webhook,
      lastDelivery: await webhookRepo.findLastDelivery(webhook.id),
    })),
  );
};

const deliveries = async ({ id, query = {}, user }: ListType & { id: number }) => {
  await findOwn(id, requireUser(user).organisationId);

  const [page, limit] = [Number(query.page ?? 1), Number(query.limit ?? 10)];
  return webhookRepo.findDeliveries({ webhookId: id, page, limit });
};

const payloadSchema = z.object({ id: z.string() });

// Saves a new delivery of the same event, so the log keeps what happened before
// and the worker sends it like any other. Partners know the event by its id.
// The caller queues it, after the transaction.
const resend = async ({ id, user }: BaseType & { id: number }) => {
  const { organisationId } = requireUser(user);

  // The lock makes a second click wait, and then find that a message is waiting
  return changeWebhooks(organisationId, async () => {
    const delivery = await webhookRepo.findDeliveryById(id, organisationId);
    if (!delivery) throw new NotFound(webhookMessages.deliveryNotFound);

    const { webhookId, event, payload, webhook } = delivery;
    if (!webhook.isActive) throw new Conflict(webhookMessages.isOff);

    const { id: eventId } = payloadSchema.parse(payload);
    if (await webhookRepo.countWaiting(webhookId, eventId)) {
      throw new Conflict(webhookMessages.stillSending);
    }

    return webhookRepo.createDelivery({
      webhookId,
      event,
      payload: payload as Prisma.InputJsonObject,
    });
  });
};

const updateStatus = async ({
  id,
  isActive,
  user,
}: BaseType & WebhookStatusDto & { id: number }) => {
  const { organisationId } = requireUser(user);

  return changeWebhooks(organisationId, async () => {
    await findOwn(id, organisationId);
    return webhookRepo.update(id, { isActive });
  });
};

const remove = async ({ id, user }: BaseType & { id: number }) => {
  const { organisationId } = requireUser(user);

  await changeWebhooks(organisationId, async () => {
    await findOwn(id, organisationId);
    await webhookRepo.remove(id);
  });

  return { id };
};

const WebhookService = { create, list, deliveries, resend, updateStatus, remove };

export default WebhookService;
export { LIMIT };
