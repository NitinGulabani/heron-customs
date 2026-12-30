import express, { NextFunction, Request, Response } from "express";
import dotenv from "dotenv";
dotenv.config();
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
import { BadRequest, PayloadTooLarge } from "./exceptions";
import { handleError } from "./system/errors";

const app = express();
app.set("trust proxy", 1);
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" })); // a declaration can have hundreds of goods lines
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

// A body that cannot be read fails before it reaches an endpoint
app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(error);

  const isTooLarge = error instanceof Error && "status" in error && error.status === 413;
  const isUnreadable = error instanceof Error && "status" in error && error.status === 400;
  const result = handleError(
    isTooLarge
      ? new PayloadTooLarge("The request is too large")
      : isUnreadable
        ? new BadRequest("The request could not be read")
        : error,
  );
  res.status(result.status).json(result);
});

export default app;
