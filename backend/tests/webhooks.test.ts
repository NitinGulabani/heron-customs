import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import http, { IncomingHttpHeaders } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import type { DeclarationStatus } from "@/generated/prisma/client";
import { openApi } from "@/config/api/public/openapi";
import { prisma } from "@/db";
import { isPublicAddress, post, signPayload } from "@/lib/webhook";
import { webhookQueue } from "@/queue";
import { WebhookDeliveryService } from "@/services/webhook";
import { RETRY_AFTER } from "@/services/webhook/delivery.service";
import { lockSecret } from "@/services/webhook/secret";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
  TAX_NUMBER,
} from "./helper";

// A public address, so that no test needs DNS
const PUBLIC_URL = "https://93.184.215.14/hooks";
const ALL = ["declaration.status_changed", "declaration.lodged", "declaration.cleared"];

let api: Awaited<ReturnType<typeof startApi>>;

// The partner's server
type Received = { headers: IncomingHttpHeaders; body: string };
let received: Received[] = [];
let answer: { status: number; headers?: Record<string, string>; delay?: number } = { status: 200 };
const partner = http.createServer((req, res) => {
  const parts: Buffer[] = [];
  req.on("data", (part: Buffer) => parts.push(part));
  req.on("end", () => {
    received.push({ headers: req.headers, body: Buffer.concat(parts).toString() });
    const { status, headers, delay = 0 } = answer;
    setTimeout(() => res.writeHead(status, headers).end("ignored"), delay).unref();
  });
});
let partnerUrl: string;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const token = async (email: string) => (await api.login(email)).accessToken;
  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisationId, "DECLARANT")).email),
    broker: await token((await createUser(organisationId, "BROKER")).email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
let own: Org;
let other: Org;

before(async () => {
  api = await startApi();
  own = await setUp();
  other = await setUp();
  await new Promise<void>((resolve) => partner.listen(0, "127.0.0.1", resolve));
  partnerUrl = `http://127.0.0.1:${(partner.address() as AddressInfo).port}/hook`;
});

beforeEach(async () => {
  received = [];
  answer = { status: 200 };
  await prisma.webhook.deleteMany({
    where: { organisationId: { in: [own.organisationId, other.organisationId] } },
  });
});

after(async () => {
  partner.close();
  partner.closeAllConnections();
  await api.stop();
});

const create = (token: string, body: object) => api.call("POST", "webhooks/create", { token, body });

const addWebhook = async (org: Org, events = ALL, url = PUBLIC_URL) => {
  const res = await create(org.admin, { url, events });
  assert.equal(res.status, 201, res.text);
  return res.json.data as { id: number; secret: string };
};

const add = ({ organisationId, importerId, portId }: Org, status: DeclarationStatus = "APPROVED") =>
  createDeclaration({ organisationId, importerId, portId, status });

const act = (action: string, id: number, token: string, body: object) =>
  api.call("POST", `declarations/${action}/${id}`, { token, body });

const deliveriesOf = (webhookId: number) =>
  prisma.webhookDelivery.findMany({ where: { webhookId }, orderBy: { id: "asc" } });

type Payload = {
  id: string;
  event: string;
  data: { previousStatus: string; declaration: { id: number; status: string } };
};
const payloadOf = ({ payload }: { payload: unknown }) => payload as Payload;

// Saved directly, because the API refuses the address of this machine
const addDelivery = async (url = partnerUrl) => {
  const webhook = await prisma.webhook.create({
    data: { organisationId: own.organisationId, url, events: ALL, secret: lockSecret("whsec_test") },
  });
  const payload = { id: "event-1", event: ALL[1], data: { name: "Zoë €" } };
  const { id } = await prisma.webhookDelivery.create({
    data: { webhookId: webhook.id, event: ALL[1], payload },
  });
  return { id, webhookId: webhook.id, payload };
};

const local = { isAllowed: () => true };
const findDelivery = (id: number) => prisma.webhookDelivery.findUniqueOrThrow({ where: { id } });

test("the secret is shown once, and only saved encrypted", async () => {
  const res = await create(own.admin, { url: ` ${PUBLIC_URL}#part `, events: [ALL[2], ALL[0], ALL[2]] });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const { id, secret, url, events, isActive } = res.json.data;
  assert.match(secret, /^whsec_[\w-]{43}$/);
  assert.deepEqual([url, events, isActive], [PUBLIC_URL, [ALL[0], ALL[2]], true]);

  const saved = await prisma.webhook.findUniqueOrThrow({ where: { id } });
  assert.ok(!JSON.stringify(saved).includes(secret));

  const list = await api.call("GET", "webhooks/list", { token: own.admin });
  assert.equal(list.json.data.length, 1);
  assert.ok(!list.text.includes("secret"));
});

test("only Admins manage webhooks, and only those of their organisation", async () => {
  const { id } = await addWebhook(own);
  const status = (token: string) =>
    api.call("PUT", `webhooks/status/${id}`, { token, body: { isActive: false } });
  const remove = (token: string) => api.call("DELETE", `webhooks/remove/${id}`, { token });

  for (const token of [own.declarant, own.broker]) {
    assert.equal((await create(token, { url: PUBLIC_URL, events: ALL })).status, 403);
    assert.equal((await api.call("GET", "webhooks/list", { token })).status, 403);
    assert.equal((await status(token)).status, 403);
    assert.equal((await remove(token)).status, 403);
  }
  assert.deepEqual((await api.call("GET", "webhooks/list", { token: other.admin })).json.data, []);
  assert.equal((await status(other.admin)).status, 404);
  assert.equal((await remove(other.admin)).status, 404);

  const saved = await prisma.webhook.findUniqueOrThrow({ where: { id } });
  assert.equal(saved.isActive, true);
  assert.equal((await remove(own.admin)).status, 200);
  assert.equal(await prisma.webhook.count({ where: { id } }), 0);
});

test("wrong values are refused, and an organisation has at most 10", async () => {
  for (const body of [
    { url: PUBLIC_URL, events: [] },
    { url: PUBLIC_URL, events: ["declaration.deleted"] },
    { url: PUBLIC_URL },
    { events: ALL },
    { url: "partner.com/hook", events: ALL },
    { url: "http://93.184.215.14/hook", events: ALL },
    { url: "ftp://93.184.215.14/hook", events: ALL },
    { url: "https://name:word@93.184.215.14/hook", events: ALL },
    { url: `${PUBLIC_URL}/${"x".repeat(2048)}`, events: ALL },
    { url: PUBLIC_URL, events: ALL, organisationId: other.organisationId },
  ]) {
    assert.equal((await create(own.admin, body)).status, 422, JSON.stringify(body).slice(0, 100));
  }

  const results = await Promise.all(
    Array.from({ length: 12 }, () => create(other.admin, { url: PUBLIC_URL, events: ALL })),
  );
  const statuses = results.map(({ status }) => status).sort();
  assert.deepEqual(statuses, [...Array(10).fill(201), 409, 409]);
});

test("URLs to this machine, Docker services and private addresses are refused", async () => {
  const hosts = [
    "localhost", "LOCALHOST.", "app.localhost", "mysql", "redis:6379", "minio:9000", "api1:3000", "mysql.",
    "host.docker.internal", "printer.local", "127.0.0.1", "127.1", "2130706433", "0x7f000001", "0177.0.0.1",
    "0.0.0.0", "10.1.2.3", "172.17.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1",
    "224.0.0.1", "255.255.255.255", "[::1]", "[::]", "[::ffff:127.0.0.1]", "[::ffff:10.0.0.1]",
    "[64:ff9b::7f00:1]", "[fd00::1]", "[fe80::1]", "[2002:7f00:1::]", "[2001:db8::1]",
  ];
  for (const host of hosts) {
    const res = await create(own.admin, { url: `https://${host}/hook`, events: ALL });
    assert.equal(res.status, 422, host);
    assert.match(res.json.errors.url, /public address/, host);
  }
  assert.equal(await prisma.webhook.count({ where: { organisationId: own.organisationId } }), 0);

  for (const address of ["8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111"]) {
    assert.ok(isPublicAddress(address), address);
  }
});

test("a private address is also refused when sending, whatever the name says", async () => {
  const { port } = new URL(partnerUrl);
  // The second one is a name that only DNS turns into a private address
  for (const url of [partnerUrl, `http://localhost:${port}/hook`]) {
    await assert.rejects(post({ url, headers: {}, body: "{}" }), /public address/, url);

    const { id } = await addDelivery(url);
    await WebhookDeliveryService.send(id);
    const saved = await findDelivery(id);
    assert.deepEqual([saved.status, saved.attempts, saved.responseCode], ["PENDING", 1, null]);
    assert.match(saved.lastError ?? "", /public address/);
  }
  assert.equal(received.length, 0);
});

test("an event is signed with the secret of the webhook", async () => {
  const { id, payload } = await addDelivery();
  await WebhookDeliveryService.send(id, local);

  assert.equal(received.length, 1);
  const [{ headers, body }] = received;
  assert.deepEqual(JSON.parse(body), payload);
  assert.equal(headers["content-type"], "application/json");
  assert.equal(headers["heron-event"], ALL[1]);

  // As a partner would check it, without our own code
  const [, timestamp, signature] = /^t=(\d+),v1=([a-f0-9]{64})$/.exec(String(headers["heron-signature"])) ?? [];
  assert.ok(Math.abs(Date.now() / 1000 - Number(timestamp)) < 60);
  const sign = (secret: string) => createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  assert.equal(signature, sign("whsec_test"));
  assert.notEqual(signature, sign("whsec_other"));
  const at = new Date(Number(timestamp) * 1000);
  assert.notEqual(signPayload("whsec_test", `${body} `, at), headers["heron-signature"]);

  const saved = await findDelivery(id);
  assert.deepEqual([saved.status, saved.attempts, saved.responseCode, saved.lastError], ["DONE", 1, 200, null]);

  await WebhookDeliveryService.send(id, local);
  assert.equal(received.length, 1, "it is not sent twice");
});

test("a failed event is tried again later and later, and then given up", async () => {
  const { id } = await addDelivery();
  answer = { status: 503 };

  for (const [index, wait] of RETRY_AFTER.entries()) {
    await WebhookDeliveryService.send(id, local);
    const saved = await findDelivery(id);
    assert.deepEqual([saved.status, saved.attempts, saved.responseCode], ["PENDING", index + 1, 503]);
    const left = saved.nextAttemptAt.getTime() - Date.now();
    assert.ok(left > wait - 10_000 && left <= wait, `try ${index + 1}`);

    await WebhookDeliveryService.send(id, local);
    assert.equal(received.length, index + 1, "not before its time");
    await prisma.webhookDelivery.update({ where: { id }, data: { nextAttemptAt: new Date() } });
  }

  await WebhookDeliveryService.send(id, local);
  const saved = await findDelivery(id);
  assert.deepEqual([saved.status, saved.attempts], ["FAILED", RETRY_AFTER.length + 1]);
  assert.match(saved.lastError ?? "", /503/);
  assert.equal(new Set(received.map(({ body }) => body)).size, 1, "always the same event");
});

test("a later try can succeed, and the worker only finds events that are due", async () => {
  const { id } = await addDelivery();
  const jobId = `webhook-${id}`;
  answer = { status: 500 };
  await WebhookDeliveryService.send(id, local);

  await WebhookDeliveryService.queueDue();
  assert.equal(await webhookQueue().getJob(jobId), undefined);

  await prisma.webhookDelivery.update({ where: { id }, data: { nextAttemptAt: new Date(0) } });
  await WebhookDeliveryService.queueDue();
  assert.deepEqual((await webhookQueue().getJob(jobId))?.data, { deliveryId: id });

  answer = { status: 204 };
  await WebhookDeliveryService.send(id, local);
  const saved = await findDelivery(id);
  assert.deepEqual([saved.status, saved.attempts, saved.lastError], ["DONE", 2, null]);
});

test("a slow answer, a redirect and a closed port all count as failed", async () => {
  const slow = await addDelivery();
  answer = { status: 200, delay: 5000 };
  await WebhookDeliveryService.send(slow.id, { ...local, timeout: 200 });
  assert.match((await findDelivery(slow.id)).lastError ?? "", /No answer within/);

  received = [];
  const moved = await addDelivery();
  answer = { status: 302, headers: { location: partnerUrl } };
  await WebhookDeliveryService.send(moved.id, local);
  assert.equal(received.length, 1, "the redirect is not followed");
  assert.match((await findDelivery(moved.id)).lastError ?? "", /302/);

  const closed = await addDelivery("http://127.0.0.1:1/hook");
  await WebhookDeliveryService.send(closed.id, local);
  assert.match((await findDelivery(closed.id)).lastError ?? "", /ECONNREFUSED/);
});

test("lodging and clearing save the chosen events, without a tax number", async () => {
  const everything = await addWebhook(own);
  const onlyLodged = await addWebhook(own, [ALL[1]]);
  const { id } = await add(own);

  assert.equal((await act("lodge", id, own.admin, { version: 1, lodgementNumber: `W-${id}` })).status, 200);
  assert.equal((await act("hold", id, own.admin, { version: 2, reason: "First" })).status, 200);
  assert.equal((await act("hold", id, own.admin, { version: 3, reason: "Second" })).status, 200);
  assert.equal((await act("clear", id, own.admin, { version: 4, reference: "CLR" })).status, 200);

  const saved = await deliveriesOf(everything.id);
  assert.deepEqual(
    saved.map(payloadOf).map(({ event, data }) => [event, data.previousStatus, data.declaration.status]),
    [
      [ALL[0], "APPROVED", "LODGED"],
      [ALL[1], "APPROVED", "LODGED"],
      [ALL[0], "LODGED", "HELD"], // the second hold did not change the state
      [ALL[0], "HELD", "CLEARED"],
      [ALL[2], "HELD", "CLEARED"],
    ],
  );
  assert.ok(!JSON.stringify(saved).includes(TAX_NUMBER));
  assert.ok(!JSON.stringify(saved).toLowerCase().includes("taxnumber"));
  assert.equal(new Set(saved.map((item) => payloadOf(item).id)).size, 5);
  assert.ok(await webhookQueue().getJob(`webhook-${saved[0].id}`));

  const lodged = await deliveriesOf(onlyLodged.id);
  assert.deepEqual(lodged.map(({ event }) => event), [ALL[1]]);

  // The published description names exactly these fields
  const { WebhookEvent, Declaration } = openApi.components.schemas as unknown as Record<
    string,
    { properties: object }
  >;
  const payload = payloadOf(saved[0]);
  assert.deepEqual(Object.keys(payload).sort(), Object.keys(WebhookEvent.properties).sort());
  assert.deepEqual(
    Object.keys(payload.data.declaration).sort(),
    Object.keys(Declaration.properties).sort(),
  );
  assert.deepEqual(Object.keys(openApi.webhooks), ALL);
});

test("submitting and deciding save events, and corrections do not", async () => {
  const webhook = await addWebhook(own);
  const { id } = await add(own, "RECEIVED");
  assert.equal((await act("submit", id, own.declarant, { version: 1 })).status, 200);
  assert.equal((await act("return", id, own.broker, { version: 2, comment: "Why?" })).status, 200);

  const saved = (await deliveriesOf(webhook.id)).map(payloadOf);
  assert.deepEqual(
    saved.map(({ data }) => [data.previousStatus, data.declaration.status]),
    [["RECEIVED", "IN_REVIEW"], ["IN_REVIEW", "RETURNED"]],
  );
});

test("changes through the public API send events too", async () => {
  const webhook = await addWebhook(own);
  const { json } = await api.call("POST", "api-keys/create", {
    token: own.admin,
    body: { name: "Partner", access: "READ_WRITE" },
  });
  const { id } = await add(own, "LODGED");
  const call = (path: string, body: object) =>
    api.call("POST", `v1/declarations/${id}/${path}`, { token: json.data.key, body });

  assert.equal((await call("hold", { reason: "Inspection" })).status, 200);
  assert.equal((await call("clearance", { reference: "CLR" })).status, 200);
  assert.deepEqual(
    (await deliveriesOf(webhook.id)).map(({ event }) => event),
    [ALL[0], ALL[0], ALL[2]],
  );
});

test("events stay in the organisation, and a refused change saves none", async () => {
  const foreign = await addWebhook(other);
  const mine = await addWebhook(own);
  const { id } = await add(own);

  assert.equal((await act("clear", id, own.admin, { version: 1, reference: "CLR" })).status, 409);
  assert.equal((await act("lodge", id, own.admin, { version: 9, lodgementNumber: `S-${id}` })).status, 409);
  assert.equal((await act("lodge", id, other.admin, { version: 1, lodgementNumber: `S-${id}` })).status, 404);
  assert.equal((await deliveriesOf(mine.id)).length, 0);

  assert.equal((await act("lodge", id, own.admin, { version: 1, lodgementNumber: `S-${id}` })).status, 200);
  assert.equal((await deliveriesOf(mine.id)).length, 2);
  assert.equal((await deliveriesOf(foreign.id)).length, 0);
});

test("a webhook that is turned off gets nothing, not even what was waiting", async () => {
  const { id: webhookId } = await addWebhook(own);
  const turn = (isActive: boolean) =>
    api.call("PUT", `webhooks/status/${webhookId}`, { token: own.admin, body: { isActive } });

  const first = await add(own);
  await act("lodge", first.id, own.admin, { version: 1, lodgementNumber: `O-${first.id}` });
  assert.equal((await turn(false)).json.data.isActive, false);

  const second = await add(own);
  await act("lodge", second.id, own.admin, { version: 1, lodgementNumber: `O-${second.id}` });
  const waiting = await deliveriesOf(webhookId);
  assert.equal(waiting.length, 2);

  for (const { id } of waiting) await WebhookDeliveryService.send(id, local);
  assert.ok((await deliveriesOf(webhookId)).every(({ status }) => status === "FAILED"));
  const list = await api.call("GET", "webhooks/list", { token: own.admin });
  assert.match(list.json.data[0].lastDelivery.lastError, /turned off/);

  assert.equal((await turn(true)).json.data.isActive, true);
  await act("clear", second.id, own.admin, { version: 2, reference: "CLR" });
  assert.equal((await deliveriesOf(webhookId)).length, 4);
});

test("a webhook can be deleted while declarations change", async () => {
  const { id: webhookId } = await addWebhook(own);
  const declarations = [await add(own), await add(own), await add(own)];
  const [removed, ...lodged] = await Promise.all([
    api.call("DELETE", `webhooks/remove/${webhookId}`, { token: own.admin }),
    ...declarations.map(({ id }) =>
      act("lodge", id, own.admin, { version: 1, lodgementNumber: `D-${id}` }),
    ),
  ]);
  assert.equal(removed.status, 200, removed.text);
  assert.deepEqual(lodged.map(({ status }) => status), [200, 200, 200]);
  assert.equal((await deliveriesOf(webhookId)).length, 0);
});

const logOf = (webhookId: number, token = own.admin, query = "") =>
  api.call("GET", `webhooks/deliveries/${webhookId}${query}`, { token });
const resend = (id: number, token = own.admin) =>
  api.call("POST", `webhooks/resend/${id}`, { token });
const finish = (id: number, data: { status: "DONE" | "FAILED"; attempts: number; lastError?: string }) =>
  prisma.webhookDelivery.update({ where: { id }, data });

test("the delivery log has pages, the newest first, and no secrets", async () => {
  const { id: first, webhookId } = await addDelivery();
  await finish(first, { status: "FAILED", attempts: 8, lastError: "The answer was 503" });
  const { payload } = await findDelivery(first);
  for (let index = 1; index < 12; index += 1) {
    await prisma.webhookDelivery.create({
      data: {
        webhookId,
        event: ALL[0],
        payload: payload ?? {},
        createdAt: new Date(Date.now() + index * 1000),
      },
    });
  }
  await addDelivery(); // of another webhook

  const pages = [await logOf(webhookId), await logOf(webhookId, own.admin, "?page=2&limit=10")];
  assert.deepEqual(pages.map(({ status }) => status), [200, 200]);
  assert.deepEqual(pages.map(({ json }) => json.data.length), [10, 2]);
  assert.deepEqual(pages[0].json.meta, { total: 12, page: 1, limit: 10, totalPages: 2 });

  const rows = pages.flatMap(({ json }) => json.data as { id: number; createdAt: string }[]);
  assert.deepEqual(
    rows.map(({ id }) => id),
    (await deliveriesOf(webhookId)).map(({ id }) => id).reverse(),
  );
  const { createdAt, ...oldest } = rows[11];
  assert.ok(createdAt);
  assert.deepEqual(oldest, {
    id: first, event: ALL[1], status: "FAILED", attempts: 8, responseCode: null, lastError: "The answer was 503",
  });

  const { secret } = await prisma.webhook.findUniqueOrThrow({ where: { id: webhookId } });
  for (const { text } of pages) {
    assert.ok(!text.includes(secret) && !/secret|whsec|payload/i.test(text));
  }
  for (const query of ["?page=0", "?limit=101", "?webhookId=1", "?organisationId=1"]) {
    assert.equal((await logOf(webhookId, own.admin, query)).status, 422, query);
  }
});

test("only Admins of the organisation see the log and send again", async () => {
  const { id, webhookId } = await addDelivery();
  await finish(id, { status: "FAILED", attempts: 8 });

  for (const token of [own.declarant, own.broker]) {
    assert.equal((await logOf(webhookId, token)).status, 403);
    assert.equal((await resend(id, token)).status, 403);
  }
  for (const res of [await logOf(webhookId, other.admin), await resend(id, other.admin)]) {
    assert.equal(res.status, 404);
    assert.ok(!res.text.includes(partnerUrl));
  }
  assert.equal((await api.call("GET", `webhooks/deliveries/${webhookId}`)).status, 401);
  assert.equal((await api.call("POST", `webhooks/resend/${id}`)).status, 401);
  assert.equal((await deliveriesOf(webhookId)).length, 1);
});

test("sending again saves a new delivery of the same event, which the worker sends", async () => {
  const { id, webhookId, payload } = await addDelivery();
  await finish(id, { status: "FAILED", attempts: 8, lastError: "The answer was 503" });
  const before = await findDelivery(id);

  const res = await resend(id);
  assert.equal(res.status, 201, res.text);
  assert.ok(!/secret|whsec|payload/i.test(res.text));
  const { id: newId, status, attempts } = res.json.data;
  assert.deepEqual([newId === id, status, attempts], [false, "PENDING", 0]);
  assert.deepEqual((await webhookQueue().getJob(`webhook-${newId}`))?.data, { deliveryId: newId });
  assert.deepEqual(await findDelivery(id), before, "the log keeps the old one");

  await WebhookDeliveryService.send(newId, local);
  assert.equal(received.length, 1);
  assert.deepEqual(JSON.parse(received[0].body), payload, "with the same event id");
  assert.equal((await findDelivery(newId)).status, "DONE");

  // One that arrived can be sent again too
  assert.equal((await resend(newId)).status, 201);
  assert.equal((await deliveriesOf(webhookId)).length, 3);
});

test("sending again also refuses private addresses", async () => {
  const { id } = await addDelivery();
  await finish(id, { status: "FAILED", attempts: 8 });
  const { json } = await resend(id);

  await WebhookDeliveryService.send(json.data.id); // as the worker calls it
  assert.match((await findDelivery(json.data.id)).lastError ?? "", /public address/);
  assert.equal(received.length, 0);
});

test("a message is not sent again while it waits, or while the webhook is off", async () => {
  const { id, webhookId } = await addDelivery();
  assert.equal((await resend(id)).status, 409);

  await finish(id, { status: "FAILED", attempts: 8 });
  const clicks = await Promise.all([resend(id), resend(id), resend(id)]);
  assert.deepEqual(clicks.map(({ status }) => status).sort(), [201, 409, 409]);
  assert.equal((await deliveriesOf(webhookId)).length, 2);

  await prisma.webhookDelivery.updateMany({ where: { webhookId }, data: { status: "FAILED" } });
  await prisma.webhook.update({ where: { id: webhookId }, data: { isActive: false } });
  const res = await resend(id);
  assert.equal(res.status, 409);
  assert.match(res.json.message, /Turn the webhook on/);
  assert.equal((await resend(999_999_999)).status, 404);
});
