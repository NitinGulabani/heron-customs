import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { config } from "./config.js";

// Region and credentials come from the standard AWS_* environment variables
export const s3 = new S3Client(
  config.s3Endpoint ? { endpoint: config.s3Endpoint, forcePathStyle: true } : {},
);

const Bucket = config.s3Bucket;

export const putFile = async (Key: string, Body: Buffer, ContentType: string) => {
  await s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
};

export const getFile = async (Key: string): Promise<Buffer | null> => {
  try {
    const { Body } = await s3.send(new GetObjectCommand({ Bucket, Key }));
    return Body ? Buffer.from(await Body.transformToByteArray()) : null;
  } catch (error) {
    if (error instanceof NoSuchKey) return null;
    throw error;
  }
};

export const removeFile = async (Key: string) => {
  await s3.send(new DeleteObjectCommand({ Bucket, Key }));
};
