import { openDB } from "idb";
import { AuthDatabase, AuthTokens, VerificationSession } from "./type";

const DB_NAME = "billaro-auth";
const STORE_NAME = "tokens";
const DB_VERSION = 1;

const getDatabase = async (): Promise<AuthDatabase> => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
};

/**
 * --------------------------------------------------------------------------
 * Get
 * --------------------------------------------------------------------------
 */

const getTokens = async (): Promise<AuthTokens> => {
  const db = await getDatabase();

  const accessToken = (await db.get(STORE_NAME, "accessToken")) ?? null;

  const refreshToken = (await db.get(STORE_NAME, "refreshToken")) ?? null;

  return {
    accessToken,
    refreshToken,
  };
};

const getAccessToken = async () => {
  const db = await getDatabase();

  return (await db.get(STORE_NAME, "accessToken")) ?? null;
};

const getRefreshToken = async () => {
  const db = await getDatabase();

  return (await db.get(STORE_NAME, "refreshToken")) ?? null;
};

/**
 * --------------------------------------------------------------------------
 * Set
 * --------------------------------------------------------------------------
 */

const setTokens = async ({ accessToken, refreshToken }: AuthTokens) => {
  const db = await getDatabase();

  const transaction = db.transaction(STORE_NAME, "readwrite");

  await transaction.store.put(accessToken, "accessToken");

  await transaction.store.put(refreshToken, "refreshToken");

  await transaction.done;
};

const setAccessToken = async (accessToken: string) => {
  const db = await getDatabase();

  await db.put(STORE_NAME, accessToken, "accessToken");
};

const setRefreshToken = async (refreshToken: string) => {
  const db = await getDatabase();

  await db.put(STORE_NAME, refreshToken, "refreshToken");
};

const setVerification = async (verification: VerificationSession) => {
  const db = await getDatabase();

  await db.put(STORE_NAME, verification, "verification");
};

const getVerification = async (): Promise<VerificationSession | null> => {
  const db = await getDatabase();

  const verification = await db.get(STORE_NAME, "verification");

  return verification ?? null;
};

const clearVerification = async () => {
  const db = await getDatabase();

  await db.delete(STORE_NAME, "verification");
};

/**
 * --------------------------------------------------------------------------
 * Clear
 * --------------------------------------------------------------------------
 */

const clearAuth = async () => {
  const db = await getDatabase();

  await db.clear(STORE_NAME);
};

export {
  getTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
  setAccessToken,
  setRefreshToken,
  setVerification,
  getVerification,
  clearVerification,
  clearAuth,
};
