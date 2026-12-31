# Heron Customs

Customs brokers upload commercial invoices, correct what was read, get approvals and lodge declarations. The full brief is in `TASK.md`.

## Folders

- `backend/` Express, TypeScript, Prisma, MySQL 8. One image runs the API (`server.ts`, two copies) and the worker (`worker.ts`).
  - Request path: `config/api` (routes, permissions) → `schemas` (zod) → `controllers` → `services` → `repositories` → `models`.
  - `lib/invoice/` reads PDFs. It has no database or network access. `services/invoice-reading/` saves the result.
  - `services/declaration/visibility.ts` is the only place that decides who sees which declaration.
  - `services/declaration/`: `submit.service.ts` checks and submits, `decision.service.ts` approves, returns, rejects and reassigns, `customs.service.ts` lodges, holds and clears, `approvers.ts` decides who may approve.
    `customs.service.ts` takes an `actor` (a user or an API key) instead of a session, so the public API can use it.
  - `lib/datetime/deadline-mark.ts` decides Due soon and Late.
  - `seed.ts` is the seed command, and `seeds/` makes its declarations and PDFs.
  - `load.ts` is the large load, and `seeds/load.ts` plans its rows. `seeds/bulk-insert.ts` sends a batch as one JSON parameter, because `createMany` is about four times slower.
  - Public API: `config/api/public/` has its endpoints and the OpenAPI description, `middlewares/api-key/` checks the key, rate and access, and `services/public-api/` calls the same services as the app.
  - `redis.ts` is the one connection for the queues, the rate limit and publishing. The live gateway has its own, because a subscribed connection can do nothing else.
  - `services/auth/`: `login-limit.ts` counts wrong passwords in Redis, for each email and client address. `req.ip` is the last address in `X-Forwarded-For`, which nginx adds, so users cannot fake it.
  - `lib/approval/` matches rules. `services/approval-rule/` manages them. `repositories/approval-rule/match-query.ts` is the same matching as SQL, for the preview of a draft.
  - `services/declaration/change.ts` wraps every change of a saved declaration. It locks, compares the state before and after, saves webhook events, and tells open pages after the commit.
  - `services/webhook/`: `webhook.service.ts` manages webhooks, `delivery.service.ts` saves, sends and retries events. `resend` in `webhook.service.ts` saves a new delivery of the same event, so the log keeps the old one. `lib/webhook/` signs, sends and blocks private addresses.
  - `services/live/`: `gateway.ts` holds the WebSockets of one API copy (`/api/live`), `events.ts` publishes through Redis, `viewers.ts` keeps who is viewing.
  - `repositories/report/` holds the SQL of the reports, and `services/report/` the shape of the answers.
  - `services/export/` makes the CSV files in the worker: `columns.ts` lists the columns, and `lib/csv/` writes the cells.
  - `services/audit/`: `index.ts` compares and saves changes, `history.service.ts` reads them for the audit page.
  - `services/email/` saves emails in the `emails` table, and `mail.ts` sends them from the worker.
  - `prisma/migrations/`, `tests/` (`tests/fixtures/` holds the sample PDFs, `lib/file/text-pdf.ts` builds more).
- `frontend/` React, Vite, Tailwind. Pages in `src/app`, forms in `src/components/form`, shared controls in `src/ui`. `src/system/live` connects, and `src/hooks/live` refreshes the queries.
- `nginx/` serves the frontend and balances `/api`. `samples/` holds the example invoices.

## Commands

```bash
docker compose up -d --build                # build and start everything
docker compose exec api1 node dist/seed.js  # demo data, safe to repeat
docker compose exec api1 node dist/load.js  # 200,000 declarations, continues if it was stopped
docker compose run --rm test                # type check and tests; rebuild first
docker compose logs -f worker

# On the host
cd backend && npx tsc --noEmit -p tsconfig.test.json   # misses a few errors that `npm run build` finds
cd backend && npx tsx --tsconfig tsconfig.test.json --test tests/invoice-reader.test.ts   # no database needed
cd frontend && npx tsc --noEmit
```

After changing `schema.prisma`, add a migration folder and run `npx prisma generate`.

## Rules

- Take `organisationId` only from the session, never from the request.
- Return `taxNumber` only to Admins, and never write it to the audit log.
- No `any` in new code (older code has some), and no `@ts-ignore`.
- Money and weights are decimals and travel as text. Never use floats. Weights are kilograms with 3 decimals.
- Every change to a declaration or its lines increases `version` and writes an `AuditLog` in the same transaction.
- Change a saved declaration only inside `changeDeclaration`, or webhooks and open pages miss it. Changes of many at once (deadlines) publish a `refresh` instead.
- Lock the organisation before the declaration (`changeDeclaration` or `lockRow`), to avoid deadlocks. Rule and webhook changes lock the organisation for update.
- When a new deadline depends on a port, pass its `portId` to `changeDeclaration`, which locks it before the declaration, as `port.service.ts` does.
- Create sessions only inside `holdUser` in `auth.service.ts`. Otherwise one can survive a password change that happens at the same moment.
- `reviewedBy` and `findBrokersWhoSee` in `visibility.ts` say the same thing in two directions. Change them together: a test compares them.
- `matchesRule` and `match-query.ts` say the same thing in TypeScript and SQL. Change them together: a test compares them with random rules. Check the time of the preview with 200,000 declarations, and never add a subquery or join for each condition.
- The delivery log never returns the payload or the secret.
- Live messages carry ids only, never values.
- Redis pub/sub ignores the database number, so the channel name includes it. Otherwise the tests would reach the running app.
- Never send to a webhook URL except through `lib/webhook/post.ts`, which checks the address while connecting.
- Delete rows by id, not by `declarationId`. MySQL locks the gaps, and two submissions at once then deadlock.
- Create emails in the same transaction as the change, and queue them after it.
- Seeded declarations are found by `externalReference` (`DEMO-01`), which is their place in the list. Add new ones at the end.
- Docker has little memory. Never run a second copy of the stack, and keep tests at one file at a time: three at once made MySQL run out of memory. If a rebuild hangs, run `docker compose stop` (never `down -v`) and build one image at a time.
- An endpoint under `/api/v1` needs a read-write key unless its permission is `api.read`. Change `openapi.ts` together with the endpoint or the serializer: a test compares them.
- The list finds the ids of a page first, then reads the rows. Keep it that way, and check a new filter or sort with 200,000 declarations. `declarations_filters_idx` holds every filter column.
- Reports are added up by MySQL, from the indexes alone. `declarations_lodgements_idx` and the other report indexes hold every column that they read, so check the plan and the time with 200,000 declarations after a change.
- Days and months in reports, exports and the audit history follow the time zone of the organisation.
- The list and the export both get their rows from `filteredDeclarations` in `visibility.ts`. Never filter an export another way.
- Write CSV only with `lib/csv/`, which stops formulas. Never add tax numbers to an export.
- The audit history has over a million rows. It pages by time and id, and never counts.
- Fields in `editedFields` were corrected by a user. The reader must not touch them.
- Never delete files or database data without asking.

## Style

- Two spaces, double quotes, arrow functions, exports at the end of the file, `@/` imports.
- User-facing text goes in `messages/`, in short plain English. Comments explain why, not what.
- Tests go through the API and a real `heron_test` database.

## Done

- Sign-in, users, sessions, roles and permissions
- Importers, ports, exchange rates, organisation settings, lodgement deadlines
- Invoice upload, storage, reading in the worker, and the review screen
- Limit on wrong passwords, and a new password ends the other sessions
- Correcting the importer, port and arrival date, with a new deadline
- Submit with currency conversion, approval rules with history, approve, return, reject, reassign (6, 7, 8)
- Lodge, hold and clear, with Late and Due soon marks (6, 9)
- List filters, sorting and pages (10)
- Emails for approvals, returns, rejections and holds (14)
- Seeded declarations in every state, with PDFs
- The command that loads 200,000 declarations, and a list that stays fast with them
- Public API with keys, rate limit and OpenAPI (12)
- Live updates and who is viewing (11)
- Webhooks (13)
- Reports, CSV export, audit history (15, 16)
- Optional: webhook delivery log with "Send again", and the preview of a draft rule

## Invoice reader limits

- No scans, passwords, or more than 50 pages. Labels must be in English.
- Dates such as 05/10/2026 are read day first, with low confidence. A plain `$` is read as USD, also with low confidence.
