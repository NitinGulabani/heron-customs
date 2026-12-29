import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { config } from "./config.js";
import { PrismaClient } from "./generated/prisma/client.js";

const url = new URL(config.databaseUrl);

export const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    allowPublicKeyRetrieval: config.dbAllowPublicKeyRetrieval,
  }),
});
