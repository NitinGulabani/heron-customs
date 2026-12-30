# Heron Customs

Customs brokers upload commercial invoices, correct what was read, get approvals and lodge declarations. The full brief is in `TASK.md`.

## Folders

- `backend/` Express, TypeScript, Prisma, MySQL 8. One image runs the API (`server.ts`, two copies) and the worker (`worker.ts`).
  - Request path: `config/api` (routes, permissions) → `schemas` (zod) → `controllers` → `services` → `repositories` → `models`.
  - `lib/invoice/` reads PDFs. It has no database or network access. `services/invoice-reading/` saves the result.
  - `services/declaration/visibility.ts` is the only place that decides who sees which declaration.
  - `prisma/migrations/`, `tests/` (`tests/fixtures/` holds the sample PDFs, `tests/pdf.ts` builds more).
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
- Lock the organisation before the declaration (`lockRow`), to avoid deadlocks.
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

## Left

- Submit, approval rules, broker decisions, reassigning, currency conversion (6, 7, 8)
- Lodge, hold and clear, with Late and Due soon marks (6, 9)
- List filters and sorting, live updates, who is viewing (10, 11)
- Public API, OpenAPI, webhooks, emails (12, 13, 14)
- Reports, CSV export, audit history screen (15, 16)
- Seeded declarations and rules, and the 200,000 declaration command

## Invoice reader limits

- No scans, passwords, or more than 50 pages. Labels must be in English.
- Dates such as 05/10/2026 are read day first, with low confidence. A plain `$` is read as USD, also with low confidence.
