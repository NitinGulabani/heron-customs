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

## Demo logins (password `Password123!`)

| Organisation | Admin | Broker | Declarant |
|---|---|---|---|
| Alpha Brokerage | admin@alpha.test | broker@alpha.test | declarant@alpha.test |
| Beta Customs | admin@beta.test | broker@beta.test | declarant@beta.test |

## Stop

```bash
docker compose down       # keeps the database
docker compose down -v    # deletes the database
```

## Large data, API keys, OpenAPI, tests

TODO

## Notes

- S3 storage is LocalStack. Uploaded files are lost when its container is removed.
