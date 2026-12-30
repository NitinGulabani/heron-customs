import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "@/config";
import logger from "@/config/log";
import { prisma } from "@/db";
import { closeQueue, INVOICE_READING_QUEUE } from "@/queue";
import { InvoiceReadingService } from "@/services/invoice-reading";

const SWEEP_INTERVAL = 60_000;

const connection = new Redis(config.redisUrl, { maxRetriesPerRequest: null });
connection.on("error", (error) => logger.error("Worker connection failed", error));

const worker = new Worker<{ declarationId: number }>(
  INVOICE_READING_QUEUE,
  async ({ data }) => InvoiceReadingService.read(data.declarationId),
  { connection },
);

worker.on("error", (error) => logger.error("Worker failed", error));

worker.on("failed", (job, error) => {
  logger.error(`Reading declaration ${job?.data.declarationId} failed`, error);
  if (!job || job.attemptsMade < (job.opts.attempts ?? 1)) return;

  InvoiceReadingService.fail(
    job.data.declarationId,
    "The invoice could not be read because of a system problem",
  ).catch((cause) => logger.error("Could not save the reading failure", cause));
});

const sweep = () => {
  InvoiceReadingService.queueUnread()
    .then((count) => count && logger.info(`Queued ${count} unread invoices`))
    .catch((error) => logger.error("Could not queue unread invoices", error));
};

sweep();
const timer = setInterval(sweep, SWEEP_INTERVAL);
logger.info("Worker started");

const stop = async () => {
  clearInterval(timer);
  await worker.close(); // waits for the invoices being read
  await closeQueue();
  connection.disconnect();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGTERM", stop);
process.on("SIGINT", stop);
