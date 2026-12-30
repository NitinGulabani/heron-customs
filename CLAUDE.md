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
  - `lib/approval/` matches rules. `services/approval-rule/` manages them.
  - `services/email/` saves emails in the `emails` table, and `mail.ts` sends them from the worker.
  - `prisma/migrations/`, `tests/` (`tests/fixtures/` holds the sample PDFs, `lib/file/text-pdf.ts` builds more).
- `frontend/` React, Vite, Tailwind. Pages in `src/app`, forms in `src/components/form`, shared controls in `src/ui`.
- `nginx/` serves the frontend and balances `/api`. `samples/` holds the example invoices.

## Commands

```bash
docker compose up -d --build                # build and start everything
docker compose exec api1 node dist/seed.js  # demo data, safe to repeat
docker compose run --rm test                # type check and tests; rebuild first
docker compose logs -f worker

# On the host
cd backend && npx tsc --noEmit -p tsconfig.test.json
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
- Lock the organisation before the declaration (`changeDeclaration` or `lockRow`), to avoid deadlocks. Rule changes lock the organisation for update.
- Delete rows by id, not by `declarationId`. MySQL locks the gaps, and two submissions at once then deadlock.
- Create emails in the same transaction as the change, and queue them after it.
- Seeded declarations are found by `externalReference` (`DEMO-01`), which is their place in the list. Add new ones at the end.
- Docker has little memory. Never run a second copy of the stack, and keep tests at one file at a time: three at once made MySQL run out of memory.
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
- Submit with currency conversion, approval rules with history, approve, return, reject, reassign (6, 7, 8)
- Lodge, hold and clear, with Late and Due soon marks (6, 9)
- List filters, sorting and pages (10)
- Emails for approvals, returns, rejections and holds (14)
- Seeded declarations in every state, with PDFs

## Left

- Live updates, who is viewing (11)
- Public API, OpenAPI, webhooks (12, 13)
- Reports, CSV export, audit history screen (15, 16)
- The command that loads 200,000 declarations into the first organisation, in under 10 minutes. Then check the speed of the list: sorting by deadline, importer or port has no index of its own.

## Invoice reader limits

- No scans, passwords, or more than 50 pages. Labels must be in English.
- Dates such as 05/10/2026 are read day first, with low confidence. A plain `$` is read as USD, also with low confidence.
