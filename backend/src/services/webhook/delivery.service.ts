import { randomUUID } from "node:crypto";
import type { DeclarationStatus, Prisma } from "@/generated/prisma/client";
import logger from "@/config/log";
import { post, signPayload } from "@/lib/webhook";
import { Webhook, WebhookDelivery } from "@/models";
import { queueWebhook } from "@/queue";
import { DeclarationRepository } from "@/repositories/declaration";
import { eventsSchema, WebhookEvent } from "@/schemas/webhook";
import { toPublicDeclaration } from "@/services/public-api/serializer";
import { openSecret } from "./secret";

const MINUTE = 60_000;
// The wait after each failed try. The last try is about 22 hours after the event.
const RETRY_AFTER = [1, 5, 15, 60, 180, 360, 720].map((minutes) => minutes * MINUTE);
const SWEEP_SIZE = 500;

type StatusChange = {
  organisationId: number;
  declarationId: number;
  from: DeclarationStatus;
  to: DeclarationStatus;
};

const eventsFor = (status: DeclarationStatus): WebhookEvent[] => [
  "declaration.status_changed",
  ...(status === "LODGED" ? (["declaration.lodged"] as const) : []),
  ...(status === "CLEARED" ? (["declaration.cleared"] as const) : []),
];

// Call inside the same transaction as the change, so that an event is never
// lost and never sent for a change that was undone. Returns ids for queue().
const create = async ({ organisationId, declarationId, from, to }: StatusChange) => {
  const webhooks = await Webhook.findMany({
    where: { organisationId, isActive: true },
    select: { id: true, events: true },
    orderBy: { id: "asc" },
  });
  const chosen = webhooks.map(({ id, events }) => ({ id, events: eventsSchema.parse(events) }));
  const events = eventsFor(to).filter((event) => chosen.some((item) => item.events.includes(event)));
  if (!events.length) return [];

  // The same fields as the public API, which has no tax numbers
  const declaration = toPublicDeclaration(
    await DeclarationRepository.findPublicSummary({ id: declarationId, organisationId }),
  );
  const ids: number[] = [];

  for (const event of events) {
    // As text first: the column holds JSON, which has no dates
    const payload: Prisma.InputJsonValue = JSON.parse(
      JSON.stringify({
        id: randomUUID(),
        event,
        createdAt: new Date(),
        data: { previousStatus: from, declaration },
      }),
    );

    for (const webhook of chosen) {
      if (!webhook.events.includes(event)) continue;
      const { id } = await WebhookDelivery.create({
        data: { webhookId: webhook.id, event, payload },
        select: { id: true },
      });
      ids.push(id);
    }
  }
  return ids;
};

// Call after the transaction. The worker finds the events later if this fails.
const queue = async (ids: number[]) => {
  try {
    for (const id of ids) await queueWebhook(id);
  } catch (error) {
    logger.error("Could not queue webhook events", error);
  }
};

const messageOf = (error: unknown) => {
  if (!(error instanceof Error)) return String(error);
  // A name with several addresses fails with an empty message and a code
  return error.message || ("code" in error ? String(error.code) : error.name);
};

type SendOptions = Pick<Parameters<typeof post>[0], "isAllowed" | "timeout">;

// A partner that answers late can get the same event again, with the same id
const send = async (id: number, options: SendOptions = {}) => {
  const delivery = await WebhookDelivery.findUnique({ where: { id }, include: { webhook: true } });
  if (delivery?.status !== "PENDING" || delivery.nextAttemptAt > new Date()) return;

  // The webhook can be deleted while its event is sent
  const save = (data: Prisma.WebhookDeliveryUpdateManyMutationInput) =>
    WebhookDelivery.updateMany({ where: { id, status: "PENDING" }, data });

  const { webhook, event, payload } = delivery;
  if (!webhook.isActive) {
    await save({ status: "FAILED", lastError: "The webhook was turned off" });
    return;
  }

  const attempts = delivery.attempts + 1;
  let responseCode: number | null = null;
  let lastError: string | null = null;

  try {
    const body = JSON.stringify(payload);
    responseCode = await post({
      ...options,
      url: webhook.url,
      body,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Heron-Webhooks/1.0",
        "Heron-Event": event,
        "Heron-Signature": signPayload(openSecret(webhook.secret), body),
      },
    });
    if (responseCode < 200 || responseCode > 299) lastError = `The answer was ${responseCode}`;
  } catch (error) {
    lastError = messageOf(error);
  }

  if (lastError === null) {
    await save({ status: "DONE", attempts, responseCode, lastError });
    return;
  }

  const wait = RETRY_AFTER[attempts - 1];
  logger.warn(`Webhook delivery ${id} failed on try ${attempts}: ${lastError}`);
  await save({
    attempts,
    responseCode,
    lastError,
    ...(wait ? { nextAttemptAt: new Date(Date.now() + wait) } : { status: "FAILED" }),
  });
};

// Finds events to try again, and ones whose job was never queued
const queueDue = async () => {
  const due = await WebhookDelivery.findMany({
    where: { status: "PENDING", nextAttemptAt: { lte: new Date() } },
    select: { id: true },
    orderBy: { nextAttemptAt: "asc" },
    take: SWEEP_SIZE,
  });

  for (const { id } of due) await queueWebhook(id);

  return due.length;
};

const WebhookDeliveryService = { create, queue, send, queueDue };

export default WebhookDeliveryService;
export { RETRY_AFTER };
