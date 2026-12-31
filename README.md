# Heron Customs

Needs only Docker Engine and Docker Compose v2. Run every command from the repository folder, in this order.

## Setup

```bash
cp .env.example .env
docker compose up -d --build
docker compose exec api1 node dist/seed.js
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

## Notes

**Priorities.** Correct workflow and rules, separation of organisations, and speed with 200,000 declarations came first. All 17 numbered parts of the brief are built, and two of the optional ones: the rule preview and the webhook delivery log.

### Choices

- **Storage:** MinIO no longer publishes its own images, so this uses the `pgsty/minio` fork.
- **Submitting:** every value except the category and the quantities must be filled, and each line needs a net weight, because the total cannot be checked without it.
- **Approval rules:** a tariff chapter condition matches when any goods line has the chapter, and "does not equal" when no line has it. "Greater than" and "less than" are only offered for value, gross weight and tariff chapter. Everyone in the group is asked, and the first N approvals count. Submitting is refused when fewer than N people could approve.
- **Rule preview:** the rule form shows how many saved declarations the conditions match, in any state, and the 20 newest. It does not say which rule would decide, because an earlier one can match first. Submitted declarations count with their saved converted value, and those that can still change with the current rate. When a needed value or rate is missing, the declaration only counts if the other conditions decide. With 200,000 declarations it usually took under a second on the same laptop, and up to about 2 seconds with 20 tariff chapter conditions or right after a restart.
- **Own declarations:** nobody can decide on a declaration that they submitted, in this or an earlier round.
- **Reassigning:** only to the kind of approver that the rule asked for.
- **Customs:** the time of a lodgement, hold or clearance is the moment it is saved. A Held declaration can be held again with a new reason.
- **Due soon and Late** are worked out when values are loaded, so an open page does not change at the exact moment.
- **Base currency:** it can only be changed when no exchange rates are saved, because saved rates are against the old one.
- **Broker filter:** it shows what that Broker would see. The date range is that of the arrival date.
- **Wrong passwords:** 5 for the same email and address block that pair for 15 minutes, counted over all API containers. Unknown emails get the same answers. If Redis is down, nothing is counted. nginx takes the address from the connection, so behind another load balancer it needs that one's address (`set_real_ip_from`).
- **New password:** it ends the user's other sessions and live connections at once. Admins who change their own stay signed in where they did it.
- **Importer, port and arrival date** can be corrected while the invoice values can. A new port or date gives a new deadline. A port that is turned off cannot be chosen, but a declaration that already has it keeps it.
- **Saving over a change:** the page keeps what was typed, says that the declaration changed, and offers to reload.
- **Public API:** pages follow the id, so changes in between repeat or skip nothing. If Redis is down, requests are not counted, so partners can keep working. The external reference does not have to be unique.
- **Webhooks and emails** are saved with the change they are about and sent by the worker, so none are lost. A new declaration sends no webhook, because its state has not changed.
- **Sending a webhook again** is possible for messages that arrived or were given up, not while one is waiting or the webhook is off. It is not in the audit history, like the other webhook changes.
- **Reports:** days and months follow the organisation's timezone. Value and weight count lodged declarations, by month of lodging. A hold counts once for each tariff chapter on its goods lines, by the date of the last hold.
- **CSV export:** it has what the user may see when it is made, never tax numbers, and text that a spreadsheet would run as a formula is made harmless.
- **Tax numbers:** only Admins get them. The audit history says that one changed, never the number.
- **Large data:** the 200,000 declarations share 189 invoice PDFs, and no emails are sent for them.

### What the invoice reader copes with

It reads with `pdfjs-dist` in the worker, with no outside service:

- values beside or below their label, and a letterhead instead of an exporter label;
- labels such as "Inv. No.", "Date of issue", "Origin", "Seller", "Grand total" and "G.W.";
- dates such as 2026-10-05, 5 Oct 2026, October 5th, 2026 and 05.10.2026;
- kg, lb and tonnes, printed next to the number or in the column title;
- tariff codes with or without dots, currency codes and symbols, 1,234.50 and 1.234,50;
- missing values, wrapped descriptions, and goods lines over several pages.

Confidence below 70% is marked for checking. Unclear values, such as 05/10/2026 (read day first) or a plain "$" (read as USD), always score below that. Values that a user corrected are never replaced by the reader.

It does not read scans, files with a password, more than 50 pages, labels in other languages, or tables where one row's cells are at different heights.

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
