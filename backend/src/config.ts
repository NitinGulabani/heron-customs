import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required("DATABASE_URL"),
  dbAllowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === "true",
  redisUrl: required("REDIS_URL"),
  s3Endpoint: process.env.S3_ENDPOINT,
  s3Bucket: required("S3_BUCKET"),
  clientUrl: process.env.CLIENT_URL || "http://localhost:8080", // for links in emails
  mail: {
    host: process.env.SMTP_HOST || "mailpit",
    port: Number(process.env.SMTP_PORT || 1025),
    // Mailpit needs no sign-in, but Amazon SES does
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.MAIL_FROM || "Heron Customs <no-reply@heron.test>",
  },
};
