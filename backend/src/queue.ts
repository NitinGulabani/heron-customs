import { Queue } from "bullmq";
import { Redis } from "ioredis";
import { config } from "./config.js";
import logger from "./config/log";

const INVOICE_READING_QUEUE = "invoice-reading";

let connection: Redis | null = null;
let queue: Queue | null = null;

const invoiceReadingQueue = () => {
  if (!queue) {
    // Fail fast when Redis is down, so an upload does not hang
    connection = new Redis(config.redisUrl, { maxRetriesPerRequest: 1 });
    connection.on("error", (error) => logger.error("Queue connection failed", error));
    queue = new Queue(INVOICE_READING_QUEUE, { connection });
    queue.on("error", (error) => logger.error("Queue failed", error));
  }

  return queue;
};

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

const closeQueue = async () => {
  await queue?.close();
  connection?.disconnect();
  queue = null;
  connection = null;
};

export {
  INVOICE_READING_QUEUE,
  invoiceReadingQueue,
  queueInvoiceReading,
  closeQueue,
};
