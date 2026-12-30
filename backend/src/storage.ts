import { Readable } from "node:stream";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { config } from "./config.js";

// Region and credentials come from the standard AWS_* environment variables
export const s3 = new S3Client(
  config.s3Endpoint ? { endpoint: config.s3Endpoint, forcePathStyle: true } : {},
);

const Bucket = config.s3Bucket;

export const putFile = async (Key: string, Body: Buffer, ContentType: string) => {
  await s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
};

// Uploads in parts while the content is made, so it never has to fit in memory
export const putStream = async (Key: string, Body: Readable, ContentType: string) => {
  await new Upload({ client: s3, params: { Bucket, Key, Body, ContentType }, queueSize: 1 }).done();
};

export const getFileStream = async (Key: string) => {
  try {
    const { Body, ContentLength } = await s3.send(new GetObjectCommand({ Bucket, Key }));
    return Body instanceof Readable ? { stream: Body, size: ContentLength } : null;
  } catch (error) {
    if (error instanceof NoSuchKey) return null;
    throw error;
  }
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
