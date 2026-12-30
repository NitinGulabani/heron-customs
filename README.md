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

The seed adds both organisations with users, importers, ports and October to December 2026 exchange rates. It is safe to run again.

## Demo logins (password `Password123!`)

| Organisation | Admin | Broker | Declarant |
|---|---|---|---|
| Alpha Brokerage | admin@alpha.test | broker@alpha.test | declarant@alpha.test |
| Beta Customs | admin@beta.test | broker@beta.test | declarant@beta.test |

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

They use a separate `heron_test` database.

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
