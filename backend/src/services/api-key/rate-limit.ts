import logger from "@/config/log";
import { getRedis } from "@/redis";

const LIMIT = 120; // requests for each key
const WINDOW_SECONDS = 60;

type RateLimit = { limit: number; remaining: number; resetSeconds: number; isExceeded: boolean };

// The minute starts with the first request. Redis counts and keeps the time,
// so every copy of the API shares one count.
const countRequest = async (apiKeyId: number): Promise<RateLimit> => {
  const key = `api-rate:${apiKeyId}`;

  try {
    const results = await getRedis()
      .multi()
      .set(key, 0, "EX", WINDOW_SECONDS, "NX")
      .incr(key)
      .pttl(key)
      .exec();
    const [count, left] = [results?.[1]?.[1], results?.[2]?.[1]];
    if (typeof count !== "number" || typeof left !== "number") {
      throw new Error("Redis did not count the request");
    }

    return {
      limit: LIMIT,
      remaining: Math.max(LIMIT - count, 0),
      resetSeconds: Math.max(Math.ceil(left / 1000), 1),
      isExceeded: count > LIMIT,
    };
  } catch (error) {
    // Partners can keep working while Redis is down
    logger.error("Could not count an API request", error);
    return { limit: LIMIT, remaining: LIMIT, resetSeconds: WINDOW_SECONDS, isExceeded: false };
  }
};

export { countRequest, LIMIT, WINDOW_SECONDS };
