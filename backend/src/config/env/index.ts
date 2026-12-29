import dotenv from "dotenv";

dotenv.config();

const env = (key: string) => {
  const value = process?.env[key];
  if (!value) {
    throw new Error(`${key} is not defined`);
  }
  return value;
};

const optionalEnv = (key: string, fallback = "") => {
  return process?.env[key] ?? fallback;
};

const NODE_ENV = optionalEnv("NODE_ENV", "development");
const PORT = Number(process.env.PORT ?? 3000);

const AUTH_SECRET_KEY = env("AUTH_SECRET_KEY");
const ENCRYPT_KEY = env("ENCRYPT_KEY");
const AUTH_TOKEN_EXPIRES = env("AUTH_TOKEN_EXPIRES");
const REFRESH_TOKEN_EXPIRES = env("REFRESH_TOKEN_EXPIRES");

const DATABASE_URL = env("DATABASE_URL");
const REDIS_URL = env("REDIS_URL");
const S3_BUCKET = env("S3_BUCKET");
const CLIENT_URL = optionalEnv("CLIENT_URL");

export {
  NODE_ENV,
  PORT,
  AUTH_SECRET_KEY,
  AUTH_TOKEN_EXPIRES,
  REFRESH_TOKEN_EXPIRES,
  ENCRYPT_KEY,
  DATABASE_URL,
  REDIS_URL,
  S3_BUCKET,
  CLIENT_URL,
};
