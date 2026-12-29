import crypto from "crypto";
import { ALGORITHM, IV_LENGTH, TAG_LENGTH } from "./constant";
import { AUTH_SECRET_KEY } from "@/config/env";

const decrypt = <T>(encryptedData: string, key = AUTH_SECRET_KEY): T => {
  const buffer = Buffer.from(encryptedData, "base64");

  const iv = buffer.subarray(0, IV_LENGTH);

  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);

  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);

  const secretKey = crypto.createHash("sha256").update(key).digest();

  const decipher = crypto.createDecipheriv(ALGORITHM, secretKey, iv);

  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

  return JSON.parse(decrypted.toString("utf8")) as T;
};

/*
|--------------------------------------------------------------------------
| Decrypt Short Token
|--------------------------------------------------------------------------
*/

const decryptShortToken = <T>(token: string, key = AUTH_SECRET_KEY): T => {
  const secretKey = crypto.createHash("sha256").update(key).digest();

  const buffer = Buffer.from(token, "base64url");

  const iv = buffer.subarray(0, IV_LENGTH);

  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);

  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, secretKey, iv);

  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");

  return JSON.parse(decrypted) as T;
};

export { decrypt, decryptShortToken };
