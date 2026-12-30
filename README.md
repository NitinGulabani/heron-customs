# Heron Customs

Needs only Docker Engine and Docker Compose v2.

## Setup

Run from the repository folder:

```bash
cp .env.example .env
docker compose up -d --build
docker compose exec api1 node dist/seed.js
```

- App: http://localhost:8080
- Emails (Mailpit): http://localhost:8025
- Liveness: http://localhost:8080/health/live
- Readiness: http://localhost:8080/health/ready

The last command is the seed. For both organisations it adds users, importers, ports, approval rules, exchange rates, and 18 declarations each. It is safe to run again: it only adds what is missing.

The seeded declarations cover every state, and some are Due soon or Late. Each has its own invoice PDF. Their dates are relative to the day of the first run, and a later run does not move them.

## Demo logins (password `Password123!`)

| Organisation | Admin | Brokers | Declarant |
|---|---|---|---|
| Alpha Brokerage | admin@alpha.test | broker@alpha.test, broker2@alpha.test | declarant@alpha.test |
| Beta Customs | admin@beta.test | broker@beta.test, broker2@beta.test | declarant@beta.test |

## Stop

```bash
docker compose down       # keeps the database and uploaded files
docker compose down -v    # deletes both
```

## Tests

With the app running:

```bash
docker compose run --rm test
```

They use a separate `heron_test` database, and run one file at a time to need less memory.

## Large data, API keys, OpenAPI

TODO

## Notes

- S3 storage is MinIO, with files kept in a Docker volume. MinIO no longer publishes its own images, so this uses the `pgsty/minio` fork.
- Exchange rates and tax numbers in the seed are invented.
- The base currency can only be changed when no exchange rates are saved, because saved rates are against the old one.
- Invoices are read by the worker with `pdfjs-dist`, inside Docker, with no outside service. It copes with:
  - values beside or below their label, and a letterhead instead of an exporter label;
  - labels such as "Inv. No.", "Date of issue", "Origin", "Seller", "Grand total" and "G.W.";
  - dates such as 2026-10-05, 5 Oct 2026, October 5th, 2026 and 05.10.2026;
  - kg, lb and tonnes, printed next to the number or in the column title;
  - tariff codes with or without dots, currency codes and symbols, 1,234.50 and 1.234,50;
  - missing values, wrapped descriptions and goods lines over several pages.
- It does not read scans, labels in other languages, or tables where one row's cells are at different heights.
- Confidence below 70% is marked for checking. Unclear values, such as 05/10/2026 (read day first) or a plain "$" (read as USD), always score below that.
- Values that a user corrected are never replaced by the reader. The worker also looks every minute for uploads that were never read.
- A goods line needs an HS code before it can be confirmed.
- To submit, every value except the category and the quantities must be filled. Each line needs a net weight, because the total cannot be checked without it.
- Approval rules:
  - A tariff chapter condition matches when any goods line has the chapter. "Does not equal" is the exact opposite: no line has it.
  - "Greater than" and "less than" are only offered for value, gross weight and tariff chapter.
  - Named users must be Brokers or Admins.
  - Everyone in the group is asked, and the first N approvals count. Submitting is refused when fewer than N people could approve.
- Nobody can decide on a declaration that they submitted in this or an earlier round.
- An Admin can reassign a pending approval only to the kind of approver that the rule asked for. If that person was already asked, the first person is just removed, as long as enough people are left.
- If two people decide at the same time, the first is saved and the second is told to reload.
- Customs:
  - Only Admins lodge, hold and clear. The time is the moment they save it, not a time that they enter.
  - Lodgement numbers are compared without looking at upper or lower case.
  - A Held declaration can be held again with a new reason. The page shows the last hold, and the history shows them all.
  - Every active Admin is emailed about every hold, including the Admin who recorded it.
- Marks are worked out when a page is loaded, so an open page does not change by itself. A declaration is still Due soon at the exact moment of its deadline, and Late after it.
- Declaration list:
  - The Broker filter shows what that Broker would see: declarations waiting for them, and ones they have decided.
  - Brokers have no Broker filter, and can only choose importers and ports from declarations that they can see.
  - Both arrival dates are included.
- Seeded declarations:
  - Each invoice is made by the seed and read by the real invoice reader, so the values match the PDF.
  - Deadlines are always on working days. If you seed on a weekend, there may be nothing Due soon until the day before the next deadline.
  - No emails are sent for them.
- Emails are saved with the change they are about and sent by the worker. If the mail server is down, it tries again every minute for about an hour.
