# Heron Customs

Needs only Docker Engine and Docker Compose v2. Run every command from the repository folder, in this order.

## Setup

```bash

cp .env.example .env
docker compose up -d --build
docker compose exec api1 node dist/seed.js

live demo if you want to see direct output (running on aws ec2 instance) : http://13.206.207.203:8080/
```

- App: http://localhost:8080
- Emails (Mailpit): http://localhost:8025
- Liveness: http://localhost:8080/health/live
- Readiness: http://localhost:8080/health/ready

The last command is the seed. For both organisations it adds users, importers, ports, approval rules, exchange rates, and 18 declarations in every state, each with its own invoice PDF. It is safe to run again: it only adds what is missing.

## Demo logins

The password is `Password123!` for everyone.

| Organisation | Admin | Brokers | Declarant |
|---|---|---|---|
| Alpha Brokerage | admin@alpha.test | broker@alpha.test, broker2@alpha.test | declarant@alpha.test |
| Beta Customs | admin@beta.test | broker@beta.test, broker2@beta.test | declarant@beta.test |

To try an upload, sign in as a Declarant and use a PDF from `samples/`.

## Tests

With the app running:

```bash
docker compose run --rm test
```

They use their own database, storage bucket and Redis database, so they do not touch the app's data. They run one file at a time to need less memory.

## Large data

After the seed:

```bash
docker compose exec api1 node dist/load.js
```

It adds 200,000 declarations to Alpha Brokerage, received over the last two years, in every state. It took about 100 seconds on a laptop where Docker has 2 GB of memory. If it is stopped, run it again: it continues where it was.

## Public API

Partner systems use the API under http://localhost:8080/api/v1 with an API key.

- **Get a key for each organisation:** sign in as its Admin (admin@alpha.test or admin@beta.test), open **API Keys**, choose **Add**, and pick read-only or read-write. Copy the key at once, because it is only shown then. The same page revokes keys.
- **OpenAPI description:** http://localhost:8080/api/v1/openapi.json, which needs no key.
- **Rate limit:** 120 requests every 60 seconds for each key, counted over all API containers. Past it the answer is 429, and `Retry-After` says how many seconds to wait.

Examples, with your own key and ids:

```bash
KEY=hrn_...

curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/importers"
curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/ports"
curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/declarations?status=LODGED&limit=20"

# These need a read-write key. Take the ids from the answers above.
curl -H "Authorization: Bearer $KEY" -F importerId=1 -F portId=1 -F arrivalDate=2027-01-15 \
  -F externalReference=ORDER-1 -F "file=@samples/sample-1.pdf" http://localhost:8080/api/v1/declarations
curl -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"reason":"Inspection"}' http://localhost:8080/api/v1/declarations/13/hold
curl -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"reference":"CLR-1"}' http://localhost:8080/api/v1/declarations/13/clearance
```

## Webhooks

An Admin adds them in the app, under **Webhooks**: a URL, and which of these events to send.

| Event | When |
|---|---|
| `declaration.status_changed` | The state changes. Lodging and clearing send this one too. |
| `declaration.lodged` | It is lodged with customs |
| `declaration.cleared` | Customs has released the goods |

The secret of a webhook is shown once, when it is added. Every message is a `POST` with JSON:

```json
{
  "id": "0b8e4c1e-...",
  "event": "declaration.lodged",
  "createdAt": "2026-12-31T10:00:00.000Z",
  "data": { "previousStatus": "APPROVED", "declaration": { "id": 13, "status": "LODGED" } }
}
```

`declaration` has the same fields as in the list of the public API. The `Heron-Signature` header is `t=<seconds>,v1=<signature>`. To check it in Node.js, with the body exactly as it was received:

```js
const [, time, signature] = /^t=(\d+),v1=(\w+)$/.exec(header);
const expected = crypto.createHmac("sha256", secret).update(`${time}.${body}`).digest("hex");
const isValid = signature.length === expected.length &&
  crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) &&
  Date.now() / 1000 - Number(time) < 300;
```

Any 2xx answer within 10 seconds counts as received. Anything else is tried again after 1, 5 and 15 minutes, then 1, 3, 6 and 12 hours. The **Deliveries** button of a webhook opens its log, with the event, time, status, attempts and error of every message. **Send again** sends the same event once more, with the same `id` and the same retries, as a new line in the log.

To try it out, use a public HTTPS address, for example from a request catcher, because local addresses are refused.

### Left out

- The other optional parts: a page for processing failures, metrics, and comments with @mentions.
- There is no "forgot password", and only Admins can set passwords, their own included.
- The audit history does not cover users, ports, exchange rates, settings and webhooks.
- Exports are never deleted from storage.
- The tests cover the backend. The frontend has none.
- Icons and fonts come from the internet, so without it the browser shows the pages without them.
- `npm audit` still reports `cron-parser` (inside `bullmq`, for repeating jobs, which are not used) and, in the frontend, `xlsx` and `quill`. Nothing that is shipped uses those two.

## Stop

```bash
docker compose down
```

This keeps the database and the uploaded files. Adding `-v` deletes both.
