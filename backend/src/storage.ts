import { S3Client } from "@aws-sdk/client-s3";
import { config } from "./config.js";

// Region and credentials come from the standard AWS_* environment variables
export const s3 = new S3Client(
  config.s3Endpoint ? { endpoint: config.s3Endpoint, forcePathStyle: true } : {},
);
