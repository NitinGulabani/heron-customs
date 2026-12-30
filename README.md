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
- The invoice reader is not built yet: uploads are stored and queued, and stay "Pending".
