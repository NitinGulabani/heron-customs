import crypto from "crypto";
import { ALGORITHM, IV_LENGTH } from "./constant";
import { AUTH_SECRET_KEY } from "@/config/env";

const encrypt = (payload: object, key = AUTH_SECRET_KEY as string): string => {
  const iv = crypto.randomBytes(IV_LENGTH);

  const secretKey = crypto.createHash("sha256").update(key).digest();

  const cipher = crypto.createCipheriv(ALGORITHM, secretKey, iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);

  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]).toString("base64");
};

const encryptShortToken = (
  payload: object,
  key = AUTH_SECRET_KEY as string,
): string => {
  const secretKey = crypto.createHash("sha256").update(key).digest();

  const data = JSON.stringify(payload);

  const iv = crypto
    .createHmac("sha256", secretKey)
    .update(data)
    .digest()
    .subarray(0, IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, secretKey, iv);

  const encrypted = Buffer.concat([cipher.update(data, "utf8"), cipher.final()]);

  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
};

export { encrypt, encryptShortToken };
