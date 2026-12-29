This backend was copied from my old shop/billing project (Billaro). I am turning it into "Heron Customs". Read @TASK.md and @backend/prisma/schema.prisma first.

Goal: remove the shop features, keep my core structure, make the build pass.

First give me a plan: files to KEEP, DELETE and CHANGE. Do not edit until I say yes.

KEEP (adapt to the new schema):
- Folder structure and coding style
- Express setup, error handling, validation, logging, response helpers
- Generic database/repository layer
- Login, sessions, users, password hashing, permission middleware

DELETE:
- Shop features: company/branch, products, items, categories, brands, units, inventory, orders, quotations, billing invoices, purchase orders, customers, expenses, inquiries, job roles, plans, subscriptions, payments, test modules
- Their routes, endpoint configs, permission keys, types, queries, env variables, unused packages
- Old prisma/migrations

CHANGE:
- Do NOT edit schema.prisma. Change the code to fit it.
- Role is an enum on User (DECLARANT, BROKER, ADMIN). Replace role/permission tables with a role-to-permissions map in code.
- Scope data by organisationId, taken only from the logged-in user
- IDs are Int, not BigInt. There is no deletedAt, createdBy or updatedBy.

DOCKER RULES:
- Build script: "prisma generate && tsc && tsc-alias"
- Build must produce dist/server.js, dist/worker.js, dist/seed.js, dist/setup-storage.js
- Port from PORT, default 3000. Routes under /api.
- GET /health/live returns 200. GET /health/ready checks MySQL, Redis and S3, returns 200 or 503.
- Dependencies must include express, @prisma/client@7, @prisma/adapter-mariadb@7, prisma@7, bullmq, ioredis, @aws-sdk/client-s3. Update package-lock.json.
- One Prisma client, with allowPublicKeyRetrieval as in src/db.ts
- prisma.config.ts must work without DATABASE_URL (fallback mysql://build:build@localhost:3306/build)
- No top-level await in seed.ts or setup-storage.ts; use async main()
- seed.ts must use the project's password hashing helper
- Files go to S3 (src/storage.ts), not local disk. No shared state in API memory.
- List every required env variable in ../.env.example

Finish by running npm run build until there are zero errors. Do not hide errors with any, @ts-ignore or weaker tsconfig. Then tell me what you removed.