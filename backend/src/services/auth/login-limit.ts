import logger from "@/config/log";
import { hashToken } from "@/lib/generator";
import { getRedis } from "@/redis";

const LIMIT = 5; // wrong passwords for one email from one address
const BLOCK_SECONDS = 15 * 60;

type Attempt = { email: string; ip: string };

// Hashed, so that Redis holds no emails and every key has the same length
const keyOf = ({ email, ip }: Attempt) => `login-failures:${hashToken(`${email} ${ip}`)}`;

// Redis counts, so every copy of the API shares one count. People can still
// sign in while Redis is down.
const orIgnore = async <T>(step: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await step();
  } catch (error) {
    logger.error("Could not count wrong passwords", error);
    return fallback;
  }
};

// Returns how many seconds are left, or 0 when they may try
const secondsBlocked = (attempt: Attempt) =>
  orIgnore(async () => {
    const key = keyOf(attempt);
    const results = await getRedis().multi().get(key).pttl(key).exec();
    const [count, left] = [Number(results?.[0]?.[1]), Number(results?.[1]?.[1])];
    return count >= LIMIT ? Math.max(Math.ceil(left / 1000), 1) : 0;
  }, 0);

// The 15 minutes start again with every wrong password, so the last one
// allowed blocks for the whole time. Returns whether it came after the block.
const countFailure = (attempt: Attempt) =>
  orIgnore(async () => {
    const key = keyOf(attempt);
    const results = await getRedis().multi().incr(key).expire(key, BLOCK_SECONDS).exec();
    return Number(results?.[0]?.[1]) > LIMIT;
  }, false);

const clearFailures = (attempt: Attempt) =>
  orIgnore(async () => {
    await getRedis().del(keyOf(attempt));
  }, undefined);

const LoginLimit = { secondsBlocked, countFailure, clearFailures };

export default LoginLimit;
