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

## Large data

After the seed:

```bash
docker compose exec api1 node dist/load.js
```

It adds 200,000 declarations to Alpha Brokerage, received over the last two years, in every state, with goods lines, approvals and history. It took 92 seconds on a laptop where Docker has 2 GB of memory. If it is stopped, run it again: it continues where it was. A number after the command loads fewer, for example `node dist/load.js 20000`.

## Public API

Partner systems use the API under http://localhost:8080/api/v1 with an API key.

- **Get a key for each organisation:** sign in as its Admin (admin@alpha.test or admin@beta.test), open **API Keys**, and choose **Add**. Copy the key at once, because it is only shown then. The same page revokes keys.
- **OpenAPI description:** http://localhost:8080/api/v1/openapi.json, which needs no key.
- **Rate limit:** 120 requests every 60 seconds for each key, counted over all API containers. Past it the answer is 429, and `Retry-After` says how many seconds to wait.

```bash
KEY=hrn_...   # your key

curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/importers"
curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/ports"
curl -H "Authorization: Bearer $KEY" "http://localhost:8080/api/v1/declarations?status=LODGED&limit=20"

# With a read-write key, and ids from the first two
curl -H "Authorization: Bearer $KEY" -F importerId=1 -F portId=1 -F arrivalDate=2027-01-15 \
  -F externalReference=ORDER-1 -F "file=@invoice.pdf" http://localhost:8080/api/v1/declarations
curl -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"reason":"Inspection"}' http://localhost:8080/api/v1/declarations/13/hold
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

Any 2xx answer within 10 seconds counts as received. Anything else is tried again after 1, 5 and 15 minutes, then 1, 3, 6 and 12 hours. To try it out, use a public HTTPS address, for example from a request catcher, because local addresses are refused.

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
- Due soon and Late are worked out when values are loaded. An open page gets a new mark the next time that its values are read, not at the exact moment. A declaration is still Due soon at the exact moment of its deadline, and Late after it.
- Declaration list:
  - The Broker filter shows what that Broker would see: declarations waiting for them, and ones they have decided.
  - Brokers have no Broker filter, and can only choose importers and ports from declarations that they can see.
  - Both arrival dates are included.
- Seeded declarations:
  - Each invoice is made by the seed and read by the real invoice reader, so the values match the PDF.
  - Deadlines are always on working days. If you seed on a weekend, there may be nothing Due soon until the day before the next deadline.
  - No emails are sent for them.
- Emails are saved with the change they are about and sent by the worker. If the mail server is down, it tries again every minute for about an hour.
- Public API:
  - Only a hash of each key is saved. A lost key cannot be shown again, so revoke it and create a new one.
  - Pages follow the id, so a declaration that changes while a partner reads the pages is not repeated or skipped. To keep in sync, the partner sends the time of its last visit as `changedSince`.
  - A hold or clearance needs no version number. The state decides if it is still possible.
  - Refused requests count towards the rate limit too. If Redis is down, requests are not counted, so that partners can keep working.
  - The external reference does not have to be unique, so sending the same upload twice creates two declarations.
- Webhooks:
  - Events are saved with the change they are about and sent by the worker, also for changes through the public API. A new declaration sends none, because its state has not changed.
  - A message can come twice, and messages can come in another order. The partner should compare `id` and the declaration's `updatedAt`.
  - Only HTTPS URLs are accepted. Local names, Docker services and private addresses are refused when the URL is added. The address is checked again on every try, at the moment of connecting, so changing DNS later does not help. Redirects are not followed.
  - Secrets are encrypted in the database with `ENCRYPT_KEY`. If that key changes, add the webhooks again.
  - An event that is due while its webhook is off is not sent later. Deleting a webhook also deletes its messages.
  - An organisation can have 10 webhooks. The page shows the last message of each.
- Live updates:
  - The list and the detail page change by themselves, also after changes by the worker or a partner. They use one WebSocket for each open tab, and Redis brings the message to every API container.
  - A message only has the id of the declaration. The page then reads the values through the API, which checks what the user may see. Brokers only get messages about declarations they can see, and one last message when they lose one.
  - Unsaved corrections and open comments are never replaced. The page says that the declaration changed and offers to reload.
  - The detail page shows who else has it open. If an API container crashes, its viewers disappear after about a minute and a half.
  - When the connection is lost, the page connects again and reads everything on the screen again.
  - Renaming an importer or a port does not update open pages.
- Reports (Admins only):
  - Days and months follow the time zone of the organisation. Both dates of the range are included.
  - A lodgement is late when it was saved after the deadline. The month is the month of lodging.
  - Value and weight count declarations that were lodged. If the base currency was changed, each currency has its own rows.
  - Clearance time goes by the day of clearance. The total is the average over all declarations, not over the months.
  - A held declaration counts once for each tariff chapter on its goods lines, so the chapters can add up to more than the total. The date is that of its last hold.
- CSV export:
  - The button on the declaration list exports the declarations of the chosen filters, newest first, whatever the sort order of the list is.
  - The file has what the user may see at the moment it is made. If their role changes, their earlier files can no longer be downloaded.
  - Each user sees their last 5 exports, and can have 3 unfinished ones at once. If the worker stops, the export starts again when it is back.
  - Files have no tax numbers. A text that a spreadsheet would run as a formula gets a `'` in front.
  - Files are kept in S3 and are not deleted after a time.
- Audit history (Admins only):
  - It shows changes to declarations, goods lines, approval rules, API keys and importers. For a tax number it says that it changed, never the number.
  - Changes through the public API show the name of the key.
  - Changes to users, ports, exchange rates, settings and webhooks are not in it. New deadlines that follow from a changed port or setting are.
- Large data:
  - The 200,000 declarations share 189 invoice PDFs. The values always match the document, but about a thousand declarations have the same invoice.
  - Months without an exchange rate get the latest saved rate of that currency.
  - No emails are sent for them.
- Speed with 200,000 declarations: the list, its filters and every sort order take less than 0.2 seconds for Admins and Declarants, also on the last pages. A Broker who has decided 130,000 of them waits about half a second.
- With the same data, each report takes up to a second for all two years and less than 0.2 seconds for two months. A page of the audit history takes about 0.1 seconds. The export of all 200,000 declarations (75 MB) is ready in about 30 seconds.
