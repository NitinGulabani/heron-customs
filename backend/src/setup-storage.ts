import { CreateBucketCommand, HeadBucketCommand } from "@aws-sdk/client-s3";
import { config } from "./config.js";
import { s3 } from "./storage.js";

async function main() {
  const bucket = { Bucket: config.s3Bucket };

  try {
    await s3.send(new HeadBucketCommand(bucket));
  } catch {
    await s3.send(new CreateBucketCommand(bucket));
    console.log(`Created bucket ${config.s3Bucket}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
