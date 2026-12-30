import { Queue } from "bullmq";
import logger from "./config/log";
import { closeRedis, getRedis } from "./redis";

const INVOICE_READING_QUEUE = "invoice-reading";
const EMAIL_QUEUE = "email";
const WEBHOOK_QUEUE = "webhook";
const EXPORT_QUEUE = "export";

const queues = new Map<string, Queue>();

const getQueue = (name: string) => {
  const existing = queues.get(name);
  if (existing) return existing;

  const queue = new Queue(name, { connection: getRedis() });
  queue.on("error", (error) => logger.error("Queue failed", error));
  queues.set(name, queue);

  return queue;
};

const invoiceReadingQueue = () => getQueue(INVOICE_READING_QUEUE);
const emailQueue = () => getQueue(EMAIL_QUEUE);
const webhookQueue = () => getQueue(WEBHOOK_QUEUE);
const exportQueue = () => getQueue(EXPORT_QUEUE);

const queueInvoiceReading = async (declarationId: number) => {
  await invoiceReadingQueue().add(
    "read",
    { declarationId },
    {
      jobId: `declaration-${declarationId}`,
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: true,
      // The result is in the database. A kept job would block its id from being used again.
      removeOnFail: true,
    },
  );
};

// Tried once: the worker queues emails that are still unsent again every minute
const queueEmail = async (emailId: number) => {
  await emailQueue().add(
    "send",
    { emailId },
    { jobId: `email-${emailId}`, removeOnComplete: true, removeOnFail: true },
  );
};

// Tried once: the database says when to try again, and the worker looks every minute
const queueWebhook = async (deliveryId: number) => {
  await webhookQueue().add(
    "send",
    { deliveryId },
    { jobId: `webhook-${deliveryId}`, removeOnComplete: true, removeOnFail: true },
  );
};

const queueExport = async (exportId: number) => {
  await exportQueue().add(
    "build",
    { exportId },
    {
      jobId: `export-${exportId}`,
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: true,
      removeOnFail: true,
    },
  );
};

const closeQueue = async () => {
  await Promise.all([...queues.values()].map((queue) => queue.close()));
  queues.clear();
  closeRedis();
};

export {
  INVOICE_READING_QUEUE,
  EMAIL_QUEUE,
  WEBHOOK_QUEUE,
  EXPORT_QUEUE,
  invoiceReadingQueue,
  emailQueue,
  webhookQueue,
  exportQueue,
  queueInvoiceReading,
  queueEmail,
  queueWebhook,
  queueExport,
  closeQueue,
};
