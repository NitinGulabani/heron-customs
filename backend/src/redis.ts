import { Redis } from "ioredis";
import { config } from "./config.js";
import logger from "./config/log";

let connection: Redis | null = null;

// One connection for the queues, the rate limit and sending live updates
const getRedis = () => {
  if (!connection) {
    // Fail fast when Redis is down, so a request does not hang
    connection = new Redis(config.redisUrl, { maxRetriesPerRequest: 1 });
    connection.on("error", (error) => logger.error("Redis connection failed", error));
  }
  return connection;
};

const closeRedis = () => {
  connection?.disconnect();
  connection = null;
};

export { getRedis, closeRedis };
