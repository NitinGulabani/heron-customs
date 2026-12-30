# Practical: Heron Customs

## Background

Heron Customs is a B2B product that customs brokerage firms use to prepare import declarations for the goods their clients ship. Declarants upload the commercial invoice that travels with each shipment, the system reads it, approval rules that each firm sets up decide which licensed brokers must check the declaration, and admins lodge it with customs before the port's cut-off and record the outcome. Partner systems, such as freight forwarders' software, connect through a public API and webhooks.

Many firms share one deployment, and each firm is an **organisation** in the system. Organisations will use this with real trade and company data.

This practical is larger than a typical take-home. Plan your time, and tell us in your Notes what you prioritised and what you left out.

## Users

Every user belongs to one organisation and has one role:
- **Declarant**: uploads commercial invoices, checks and corrects what was read from them, assigns tariff codes, manages importers, and submits declarations for review. Declarants see every declaration in their organisation.
- **Broker**: a licensed customs broker who approves, rejects or returns the declarations waiting for their review. Brokers see the declarations waiting for them and the ones they have already decided.
- **Admin**: everything a Declarant can do, plus the organisation's settings, users, approval rules, exchange rates, ports, API keys and webhooks. Admins lodge declarations with customs and record holds and clearances, and can also approve declarations when a rule asks for an Admin.

## What to build

1. **Sign-in.** Users sign in with email and password. Each user has a timezone.

2. **Importers.** Declarants and Admins keep a list of importers (the firm's clients), each with a name, a country and a tax identification number that customs needs on every declaration. Declarants can enter or change an importer's tax number but can't see it once saved. Only Admins can view it.

3. **Declarations.** A Declarant uploads a commercial invoice (PDF only, up to 10 MB), which creates a declaration in the Received state. They also choose the importer, the port of entry and the shipment's expected arrival date. Files are stored in S3-compatible object storage.

4. **Invoice reading.** Commercial invoices are text-based PDFs, such as the ones exporters' accounting software produces. After upload, each invoice is read automatically: extract its text and find the exporter name, invoice number, invoice date, currency, total value, gross weight with its unit, country of origin, and the goods lines (description, tariff code if printed, quantity and net weight). Suggest a goods category: Electronics, Apparel, Machinery, Foodstuffs, Furniture or Other. Each value gets a confidence score from 0 to 1 showing how sure your extraction is of it. Users can see the processing status of each invoice and correct the values.

   Invoices don't share one layout, but many look like this:
   ```
   COMMERCIAL INVOICE
   Exporter: Shenzhen Brightpath Electronics Co., Ltd
   Invoice no.: SB-2026-1187
   Date: 2026-10-05
   Country of origin: China
   Currency: USD

   Description          HS code      Qty   Net weight    Value
   LED monitors 27in    8528.52.00   400   2,480.0 kg   36,000.00
   Monitor stands       8473.30.00   400     620.0 kg    4,000.00

   Total value                                    USD 40,000.00
   Gross weight                                        3,350.0 kg
   ```
   Expect variation: other labels such as "Inv. No.", "Origin" or "Total invoice value"; dates written like "5 Oct 2026"; weights in kg, lb or tonnes (t); tariff codes written with or without dots; currency symbols instead of codes; and values that are missing altogether. You don't need to handle every layout in the world. Tell us in your Notes what yours copes with.

   Extraction must run locally inside your Docker Compose setup, with no external services or API keys. Scanned documents and photos are out of scope, so you don't need OCR.

5. **Goods lines and tariff codes.** The Declarant confirms each goods line and gives it a tariff (HS) code: 6 to 10 digits, which people write with or without dots, such as `0901.21` or `090121`. Show codes in the dotted form. Every weight is kept in kilograms, whatever unit the invoice used (1 lb = 0.45359237 kg; 1 t = 1,000 kg), to three decimal places. A declaration can't be submitted while a line has no code, or while the total net weight of its lines is more than its gross weight.

6. **Workflow.** A declaration moves through these states:
   - **Received**: uploaded; the Declarant checks the values and lines and submits it for review.
   - **In review**: waiting for the approvals the rules require (see 7).
   - **Returned**: a broker has a question, with a comment. The Declarant fixes the declaration and submits it again, and the rules are checked again.
   - **Rejected**: with a reason. This is final.
   - **Approved**: every required approval has been given, by different people.
   - **Lodged**: an Admin has lodged it with customs, recording the customs lodgement number. Each lodgement number is used only once in an organisation.
   - **Held**: customs has stopped the goods for inspection or questions, with a reason. An Admin, or a partner system through the API, records the hold.
   - **Cleared**: customs has released the goods, with a clearance reference. This is final.

   Holds are lifted by recording the clearance. Nobody can approve a declaration they submitted for review. Admins can reassign a declaration's pending approvals to a different broker, for example when someone is on holiday.

7. **Approval rules.** Admins set up their organisation's approval rules in the app, without code changes. Each rule has:
   - **Conditions** on the declaration's value (in the organisation's base currency), country of origin, tariff chapter (the first two digits of any line's code), gross weight in kilograms, or importer. The operators are equals, does not equal, greater than, less than and is one of. A rule's conditions are combined with either AND or OR.
   - **One outcome**: either *require N approvals* (1 to 3) from a group (all Brokers, all Admins, or named users), with a priority of Low, Normal, High or Urgent; or *reject automatically* with a reason.

   Rules are checked when a declaration is submitted for review, in the order the Admin puts them in, and the first rule that matches decides. If none match, the declaration needs one approval from any Broker, at Normal priority. Admins can add, edit, reorder, turn off and delete rules. Each declaration shows which rule decided its approvals.

8. **Currencies.** Each organisation has a base currency. Customs uses one exchange rate per currency per calendar month, which Admins enter. When a declaration is submitted for review, its total value is converted to the base currency using the rate for the month of the invoice date; rules and reports use that converted value. If there is no rate for that month, submission is refused with a clear message.

9. **Lodgement deadline.** Admins keep a list of ports, each with a timezone and a daily cut-off time, such as Rotterdam, Europe/Amsterdam, 16:00.
   - A declaration's **deadline** is the port's cut-off time, in the port's own timezone, on the working day that is *N* working days before the arrival date. Working days are Monday to Friday at the port. *N* is an organisation setting with a default of 1.
   - Show the deadline in the organisation's timezone.
   - A declaration lodged after its deadline is still accepted but is marked **Late**. One not yet lodged is marked **Due soon** within 24 hours of its deadline, and **Late** once the deadline has passed.

10. **Declaration list.** Users can filter declarations by state, broker, importer, port and date range, sort them, and page through them. Due soon and Late declarations are marked. Each declaration has a detail view with its values, lines, document, approvals and history.

11. **Live updates.** When a declaration changes, everyone looking at the list or at that declaration sees the change without reloading. The detail page shows who else is viewing the declaration right now. If a user saves changes to a declaration that someone else has changed since they opened it, don't overwrite the other person's changes: tell the user and let them reload.

12. **Public API.** Admins create API keys for partner systems, choosing read-only or read-write access, and can revoke them. With a key, a partner can:
    - list declarations (filtered by state and by "changed since") and get one declaration;
    - create a declaration by uploading a commercial invoice PDF, with the importer, port, arrival date and an optional external reference;
    - record a customs hold (with a reason) or a clearance (with a clearance reference) on a Lodged or Held declaration.

    Lists use cursor-based pagination. Each key is limited to a request rate you choose and document; past it, the API answers 429. Publish an OpenAPI description of the API.

13. **Webhooks.** Admins can register URLs to be notified of the events `declaration.status_changed`, `declaration.lodged` and `declaration.cleared`, for example to update a freight forwarder's system.

14. **Email notifications.**
    - Brokers are emailed when a declaration needs their approval.
    - The Declarant who submitted a declaration is emailed when it is returned or rejected.
    - All Admins are emailed when customs puts a declaration on hold.

15. **Reports.** For Admins:
    - lodgements per port per month, split into on time and late;
    - declared value in the base currency and gross weight in kilograms, by country of origin per month;
    - average hours from received to cleared;
    - holds by tariff chapter.

    Reports can be filtered by date range. Any filtered declaration list can be exported to CSV; organisations can have hundreds of thousands of declarations, so the export may take a while, and the user downloads the file when it is ready.

16. **Audit history.** Admins can see who changed what, and when: on each declaration and its lines, on approval rules, on API keys and on importer tax numbers. Changes made through the public API show which key made them.

17. **Organisation settings.** Timezone, base currency and the number of working days before arrival for the lodgement deadline.

## If you have time

These are optional. Pick any, or something else you think matters:
- previewing which existing declarations a draft rule would match before saving it;
- a webhook delivery log, with a way to send a delivery again;
- an admin view of processing failures;
- a metrics endpoint;
- comments on declarations with @mentions.

## What we provide

This brief and a `samples/` folder with three example commercial invoices as text-based PDFs. They are a starting point, not a test set: make more of your own to cover the variations described above. A word processor or a browser's print-to-PDF will produce text-based PDFs.

## Technical requirements

- The backend uses Node.js, TypeScript, Express and MySQL 8. The frontend uses React and TypeScript. Use any other libraries you like, and add Redis if you need it.
- Everything runs with Docker Compose. That includes the API, the frontend, MySQL, S3-compatible storage (MinIO or LocalStack), a local SMTP catcher such as Mailpit, and anything else you add.
- In production we run several copies of the API behind a load balancer, plus one or more background workers. Your Compose setup must do the same: **at least two API containers behind one entry point** (for example nginx), so we can test the app that way.
- The load balancer needs a liveness endpoint and a readiness endpoint.
- Write the code so it could run on AWS in production: use the AWS SDK for storage, and keep all configuration in environment variables.
- Provide a seed command that creates **two organisations, each with at least one user of every role**, plus importers, ports in different timezones, exchange rates, a few approval rules and enough declarations in different states to make the app meaningful to explore.
- Provide a second command that loads **200,000 declarations** into the first organisation, so we can try the app at a realistic size. It should finish in under 10 minutes.

## How we will run it

We will run **exactly the commands in your README**, in order, on a clean Ubuntu 24.04 (x86_64) machine that has only Docker Engine 27 and Docker Compose v2 installed. Nothing else is installed: no Node and no make.

If the application does not start this way, the submission is not evaluated. Please test it from a fresh clone before you submit.

## What to submit

Submit a GitHub repository and give us access by the deadline in your invitation. The README must include:
- the setup, seed and large-data commands;
- the demo login for each seeded user, and how to get an API key for each organisation;
- where to find the OpenAPI description;
- how to run your tests;
- a **Notes** section, where you can tell us anything you want about your work.

## AI tools

Use any AI tools you like; we expect you to. If you want, you can include your AI session transcripts or prompts in the repo.
