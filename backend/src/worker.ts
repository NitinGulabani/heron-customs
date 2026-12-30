import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "@/config";
import logger from "@/config/log";
import { prisma } from "@/db";
import { closeQueue, EMAIL_QUEUE, EXPORT_QUEUE, INVOICE_READING_QUEUE, WEBHOOK_QUEUE } from "@/queue";
import { EmailService } from "@/services/email";
import { ExportService } from "@/services/export";
import { InvoiceReadingService } from "@/services/invoice-reading";
import { WebhookDeliveryService } from "@/services/webhook";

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

const emailWorker = new Worker<{ emailId: number }>(
  EMAIL_QUEUE,
  async ({ data }) => EmailService.send(data.emailId),
  { connection, concurrency: 5 },
);

emailWorker.on("error", (error) => logger.error("Email worker failed", error));
emailWorker.on("failed", (job, error) => {
  logger.error(`Sending email ${job?.data.emailId} failed`, error);
});

const webhookWorker = new Worker<{ deliveryId: number }>(
  WEBHOOK_QUEUE,
  async ({ data }) => WebhookDeliveryService.send(data.deliveryId),
  { connection, concurrency: 10 }, // some partners answer slowly
);

webhookWorker.on("error", (error) => logger.error("Webhook worker failed", error));
webhookWorker.on("failed", (job, error) => {
  logger.error(`Sending webhook delivery ${job?.data.deliveryId} failed`, error);
});

// One at a time: it reads many rows, and small jobs must not wait for memory
const exportWorker = new Worker<{ exportId: number }>(
  EXPORT_QUEUE,
  async ({ data }) => ExportService.build(data.exportId),
  { connection },
);

exportWorker.on("error", (error) => logger.error("Export worker failed", error));
exportWorker.on("failed", (job, error) => {
  logger.error(`Building export ${job?.data.exportId} failed`, error);
  if (!job || job.attemptsMade < (job.opts.attempts ?? 1)) return;

  ExportService.fail(job.data.exportId).catch((cause) =>
    logger.error("Could not save the export failure", cause),
  );
});

const sweep = () => {
  EmailService.queueUnsent()
    .then((count) => count && logger.info(`Queued ${count} unsent emails`))
    .catch((error) => logger.error("Could not queue unsent emails", error));

  WebhookDeliveryService.queueDue()
    .then((count) => count && logger.info(`Queued ${count} webhook events`))
    .catch((error) => logger.error("Could not queue webhook events", error));

  ExportService.queueUnfinished()
    .then((count) => count && logger.info(`Queued ${count} unfinished exports`))
    .catch((error) => logger.error("Could not queue unfinished exports", error));

  InvoiceReadingService.queueUnread()
    .then((count) => count && logger.info(`Queued ${count} unread invoices`))
    .catch((error) => logger.error("Could not queue unread invoices", error));
};

sweep();
const timer = setInterval(sweep, SWEEP_INTERVAL);
logger.info("Worker started");

const stop = async () => {
  clearInterval(timer);
  // Waits for the invoices being read, and the emails and events being sent
  await Promise.all([
    worker.close(),
    emailWorker.close(),
    webhookWorker.close(),
    // An export can take longer than Docker waits. It starts again later.
    exportWorker.close(true),
  ]);
  await closeQueue();
  connection.disconnect();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGTERM", stop);
process.on("SIGINT", stop);
