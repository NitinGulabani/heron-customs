import { config } from "@/config";
import logger from "@/config/log";
import { getRedis } from "@/redis";

// Redis sends messages to every database, so the name keeps the tests, which
// use another database, apart from the app
const LIVE_CHANNEL = `live:${new URL(config.redisUrl).pathname.slice(1) || "0"}`;

type LiveEvent =
  // brokerIds are the Brokers who can see it, or could until this change
  | { type: "changed"; organisationId: number; declarationId: number; brokerIds: number[] }
  // Many declarations changed at once. It names none of them.
  | { type: "refresh"; organisationId: number }
  | { type: "viewers"; declarationId: number }
  // Sessions of this user were ended
  | { type: "sessions"; userId: number };

// Reaches every copy of the API. Call it after the transaction, so that nobody
// reads the old values. A page that misses it is only out of date for longer.
const publishLive = async (event: LiveEvent) => {
  try {
    await getRedis().publish(LIVE_CHANNEL, JSON.stringify(event));
  } catch (error) {
    logger.error("Could not publish a live update", error);
  }
};

export { LIVE_CHANNEL, publishLive };
export type { LiveEvent };
