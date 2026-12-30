import { Queue } from "bullmq";
import { Redis } from "ioredis";
import { config } from "./config.js";
import logger from "./config/log";

const INVOICE_READING_QUEUE = "invoice-reading";
const EMAIL_QUEUE = "email";

let connection: Redis | null = null;
const queues = new Map<string, Queue>();

const getQueue = (name: string) => {
  const existing = queues.get(name);
  if (existing) return existing;

  if (!connection) {
    // Fail fast when Redis is down, so an upload does not hang
    connection = new Redis(config.redisUrl, { maxRetriesPerRequest: 1 });
    connection.on("error", (error) => logger.error("Queue connection failed", error));
  }

  const queue = new Queue(name, { connection });
  queue.on("error", (error) => logger.error("Queue failed", error));
  queues.set(name, queue);

  return queue;
};

const invoiceReadingQueue = () => getQueue(INVOICE_READING_QUEUE);
const emailQueue = () => getQueue(EMAIL_QUEUE);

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

const closeQueue = async () => {
  await Promise.all([...queues.values()].map((queue) => queue.close()));
  connection?.disconnect();
  queues.clear();
  connection = null;
};

export {
  INVOICE_READING_QUEUE,
  EMAIL_QUEUE,
  invoiceReadingQueue,
  emailQueue,
  queueInvoiceReading,
  queueEmail,
  closeQueue,
};
