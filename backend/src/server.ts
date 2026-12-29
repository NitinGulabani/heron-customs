import express from "express";
import dotenv from "dotenv";
dotenv.config();
import { PORT } from "./config/env";
import logger from "./config/log";
import { dispatch } from "./system/core";
import bodyParser from "body-parser";
import cors from "cors";
import { corsOptions } from "./config/cors";
import cookieParser from "cookie-parser";
import { HeadBucketCommand } from "@aws-sdk/client-s3";
import { Redis } from "ioredis";
import { prisma } from "./db";
import { s3 } from "./storage";
import { config } from "./config";

const app = express();
app.set("trust proxy", 1);
app.use(cors(corsOptions));
app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser());

app.get("/health/live", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/health/ready", async (_req, res) => {
  const checks = {
    mysql: false,
    redis: false,
    s3: false,
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.mysql = true;
  } catch (error) {
    logger.error("MySQL readiness check failed", error);
  }

  const redis = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 1,
    lazyConnect: true,
  });

  try {
    await redis.connect();
    const pong = await redis.ping();
    checks.redis = pong === "PONG";
  } catch (error) {
    logger.error("Redis readiness check failed", error);
  } finally {
    redis.disconnect();
  }

  try {
    await s3.send(new HeadBucketCommand({ Bucket: config.s3Bucket }));
    checks.s3 = true;
  } catch (error) {
    logger.error("S3 readiness check failed", error);
  }

  const ready = checks.mysql && checks.redis && checks.s3;

  res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "unavailable",
    checks,
  });
});

app.use("/api", dispatch);

app.listen(PORT, () => logger.info(`Server started on port ${PORT}`));

export default app;
