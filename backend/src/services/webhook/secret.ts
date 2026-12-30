import { ENCRYPT_KEY } from "@/config/env";
import { decrypt, encrypt } from "@/lib/crypto";
import { generateToken } from "@/lib/generator";

const createSecret = () => `whsec_${generateToken()}`;

// A hash is not enough, because the worker needs the secret to sign. Encrypted,
// a copy of the database alone cannot sign messages.
const lockSecret = (secret: string) => encrypt({ secret }, ENCRYPT_KEY);
const openSecret = (locked: string) => decrypt<{ secret: string }>(locked, ENCRYPT_KEY).secret;

export { createSecret, lockSecret, openSecret };
