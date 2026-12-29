import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // The fallback is only used by "prisma generate" during the image build
  datasource: { url: process.env.DATABASE_URL ?? "mysql://build:build@localhost:3306/build" },
});
