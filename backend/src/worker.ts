import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "./config.js";

const connection = new Redis(config.redisUrl, { maxRetriesPerRequest: null });

const worker = new Worker(
  "invoice-reading",
  async (job) => {
    // TODO: download the PDF from S3, extract the values, save them
    console.log("Job received", job.id, job.data);
  },
  { connection },
);

worker.on("failed", (job, error) => console.error("Job failed", job?.id, error.message));
console.log("Worker started");

process.on("SIGTERM", async () => {
  await worker.close();
  process.exit(0);
});
