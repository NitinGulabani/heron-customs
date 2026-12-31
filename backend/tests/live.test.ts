import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { WebSocket } from "ws";
import { prisma } from "@/db";
import { getRedis } from "@/redis";
import { visibleDeclarations } from "@/services/declaration";
import { findBrokersWhoSee } from "@/services/declaration/visibility";
import { InvoiceReadingService } from "@/services/invoice-reading";
import LiveViewers from "@/services/live/viewers";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
} from "./helper";

type Api = Awaited<ReturnType<typeof startApi>>;
type Message = {
  type: string;
  declarationId?: number;
  viewers?: { id: number; name: string }[];
};

// Two copies of the API. Each has its own pages and its own connection for
// messages, so they only reach each other through Redis.
let one: Api;
let two: Api;

const open: WebSocket[] = [];

const until = async (check: () => boolean, message: string) => {
  const end = Date.now() + 5000;
  while (!check()) {
    if (Date.now() > end) assert.fail(message);
    await sleep(10);
  }
};

const connect = async (api: Api, token: string) => {
  const socket = new WebSocket(`ws://127.0.0.1:${api.port}/api/live`);
  open.push(socket);
  const messages: Message[] = [];
  let closed: number | null = null;
  socket.on("message", (content) => messages.push(JSON.parse(content.toString())));
  socket.on("close", (code) => {
    closed = code;
  });
  await new Promise((resolve, reject) => socket.once("open", resolve).once("error", reject));
  socket.send(JSON.stringify({ type: "auth", token }));
  await until(() => messages.length > 0 || closed !== null, "no answer to the token");

  return {
    socket,
    messages,
    closeCode: () => closed,
    view: (declarationId: number | null) =>
      socket.send(JSON.stringify({ type: "view", declarationId })),
    changes: () => messages.filter(({ type }) => type === "changed").map((item) => item.declarationId),
    viewers: () =>
      messages.filter(({ type }) => type === "viewers").at(-1)?.viewers?.map(({ id }) => id).sort(),
  };
};

type Page = Awaited<ReturnType<typeof connect>>;

const hears = (page: Page, id: number) =>
  until(() => page.changes().includes(id), `no message about declaration ${id}`);

const sees = async (page: Page, ids: number[]) => {
  const wanted = JSON.stringify([...ids].sort());
  await until(() => JSON.stringify(page.viewers()) === wanted, `not viewers ${wanted}`);
};

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const person = async (user: { id: number; email: string }) => ({
    id: user.id,
    token: (await one.login(user.email)).accessToken,
  });
  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    admin: await person(admin),
    declarant: await person(await createUser(organisationId, "DECLARANT")),
    broker: await person(await createUser(organisationId, "BROKER")),
    broker2: await person(await createUser(organisationId, "BROKER")),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
let own: Org;
let other: Org;

before(async () => {
  one = await startApi();
  two = await startApi();
  own = await setUp();
  other = await setUp();
});

after(async () => {
  for (const socket of open) socket.terminate();
  await two.stop();
  await one.stop();
});

const add = (
  { organisationId, importerId, portId }: Org,
  values: Partial<Parameters<typeof createDeclaration>[0]> = {},
) => createDeclaration({ organisationId, importerId, portId, ...values });

const act = (api: Api, action: string, id: number, token: string, body: object) =>
  api.call("POST", `declarations/${action}/${id}`, { token, body });

test("a change on one API copy reaches pages on both, but no other organisation", async () => {
  const first = await connect(one, own.admin.token);
  const second = await connect(two, own.declarant.token);
  const foreign = [await connect(one, other.admin.token), await connect(two, other.declarant.token)];

  const { id } = await add(own, { status: "APPROVED" });
  const lodged = await act(one, "lodge", id, own.admin.token, { version: 1, lodgementNumber: `L-${id}` });
  assert.equal(lodged.status, 200, lodged.text);
  await Promise.all([hears(first, id), hears(second, id)]);

  // One that they may hear arrives after it, so nothing was still on its way
  const theirs = await add(other, { status: "APPROVED" });
  await act(two, "lodge", theirs.id, other.admin.token, { version: 1, lodgementNumber: `L-${theirs.id}` });
  for (const page of foreign) {
    await hears(page, theirs.id);
    assert.deepEqual(page.changes(), [theirs.id]);
  }
  assert.ok(!first.changes().includes(theirs.id));

  const message = first.messages.find(({ type }) => type === "changed");
  assert.deepEqual(message, { type: "changed", declarationId: id }, "only the id is sent");
});

test("corrections, the worker and the public API are heard too", async () => {
  const page = await connect(two, own.admin.token);

  const corrected = await add(own);
  const { json } = await one.call("GET", `declarations/detail/${corrected.id}`, { token: own.declarant.token });
  const { exporterName, invoiceNumber, invoiceDate, currency, totalValue } = json.data;
  const { grossWeightKg, originCountry, category, version } = json.data;
  const saved = await one.call("PUT", `declarations/update/${corrected.id}`, {
    token: own.declarant.token,
    body: {
      exporterName: `${exporterName} 2`, invoiceNumber, invoiceDate: invoiceDate.slice(0, 10), currency,
      totalValue, grossWeightKg, originCountry, category, version, lines: [],
    },
  });
  assert.equal(saved.status, 200, saved.text);
  await hears(page, corrected.id);

  const unread = await add(own);
  await prisma.declaration.update({ where: { id: unread.id }, data: { readingStatus: "PENDING" } });
  await InvoiceReadingService.fail(unread.id, "Test");
  await hears(page, unread.id);

  const key = await one.call("POST", "api-keys/create", {
    token: own.admin.token,
    body: { name: "Partner", access: "READ_WRITE" },
  });
  const held = await add(own, { status: "LODGED" });
  const hold = await one.call("POST", `v1/declarations/${held.id}/hold`, {
    token: key.json.data.key,
    body: { reason: "Inspection" },
  });
  assert.equal(hold.status, 200, hold.text);
  await hears(page, held.id);

  const refused = await act(one, "hold", corrected.id, own.admin.token, { version: 2, reason: "x" });
  assert.equal(refused.status, 409);
  const last = await add(own, { status: "LODGED" });
  await act(one, "hold", last.id, own.admin.token, { version: 1, reason: "x" });
  await hears(page, last.id);
  assert.deepEqual(page.changes(), [corrected.id, unread.id, held.id, last.id], "one message each");
});

test("a Broker only hears about declarations they can see, and when they lose one", async () => {
  const [broker, broker2] = [
    await connect(one, own.broker.token),
    await connect(two, own.broker2.token),
  ];
  const admin = await connect(two, own.admin.token);

  // Not submitted yet, so no Broker sees it
  const hidden = await add(own, { status: "APPROVED" });
  await act(one, "lodge", hidden.id, own.admin.token, { version: 1, lodgementNumber: `B-${hidden.id}` });
  await hears(admin, hidden.id);

  const { id } = await add(own);
  await act(one, "submit", id, own.declarant.token, { version: 1 });
  await Promise.all([hears(broker, id), hears(broker2, id)]);
  assert.deepEqual([broker.changes(), broker2.changes()], [[id], [id]]);

  // Broker 1 approves. Broker 2 was asked too, and loses it now.
  await act(one, "approve", id, own.broker.token, { version: 2, comment: "" });
  await until(() => broker2.changes().length === 2, "Broker 2 was not told");
  const gone = await one.call("GET", `declarations/detail/${id}`, { token: own.broker2.token });
  assert.equal(gone.status, 404);

  // From here on, only Broker 1 hears about it
  await act(one, "lodge", id, own.admin.token, { version: 3, lodgementNumber: `B-${id}` });
  await until(() => broker.changes().length === 3, "Broker 1 was not told");
  const next = await add(own);
  await act(one, "submit", next.id, own.declarant.token, { version: 1 });
  await hears(broker2, next.id);
  assert.deepEqual(broker2.changes(), [id, id, next.id]);
});

test("the Brokers who hear about a declaration are the ones who can see it", async () => {
  const users = await prisma.user.findMany({ where: { id: { in: [own.broker.id, own.broker2.id] } } });
  for (const status of ["RECEIVED", "IN_REVIEW", "RETURNED", "APPROVED", "CLEARED"] as const) {
    for (const decision of ["PENDING", "APPROVED", "RETURNED", "REJECTED"] as const) {
      const { id } = await add(own, { status });
      await prisma.reviewAssignment.create({
        data: { organisationId: own.organisationId, declarationId: id, userId: own.broker.id, round: 1, decision },
      });
      const expected: number[] = [];
      for (const user of users) {
        const where = { AND: [visibleDeclarations(user), { id }] };
        if (await prisma.declaration.count({ where })) expected.push(user.id);
      }
      assert.deepEqual(await findBrokersWhoSee(id), expected, `${status} ${decision}`);
    }
  }
});

test("viewers on both API copies see each other, until they leave", async () => {
  const { id } = await add(own);
  const elsewhere = await add(own);
  const admin = await connect(one, own.admin.token);
  const declarant = await connect(two, own.declarant.token);
  const secondTab = await connect(one, own.declarant.token);

  admin.view(id);
  await sees(admin, [own.admin.id]);
  declarant.view(id);
  secondTab.view(id);
  await Promise.all([admin, declarant].map((page) => sees(page, [own.admin.id, own.declarant.id])));

  // Another tab of the same person is still open
  declarant.socket.close();
  await sleep(200);
  await sees(admin, [own.admin.id, own.declarant.id]);
  secondTab.view(elsewhere.id);
  await sees(admin, [own.admin.id]);
  await sees(secondTab, [own.declarant.id]);
});

test("nobody can join or watch the viewers of a declaration they may not see", async () => {
  const { id } = await add(own);
  const admin = await connect(one, own.admin.token);
  admin.view(id);
  await sees(admin, [own.admin.id]);

  const strangers = [
    await connect(two, other.admin.token),
    await connect(one, own.broker.token), // not submitted yet
  ];
  for (const page of strangers) page.view(id);
  await sleep(300);
  assert.deepEqual((await LiveViewers.list(id)).map((viewer) => viewer.id), [own.admin.id]);
  for (const page of strangers) assert.equal(page.viewers(), undefined);

  // The Broker's page starts to count once the declaration is waiting for them
  await act(two, "submit", id, own.declarant.token, { version: 1 });
  await sees(admin, [own.admin.id, own.broker.id]);

  // And stops when a colleague decides
  await act(two, "approve", id, own.broker2.token, { version: 2, comment: "" });
  await sees(admin, [own.admin.id]);
});

test("viewers of an API copy that crashed disappear", async () => {
  const { id } = await add(own);
  const admin = await connect(one, own.admin.token);
  admin.view(id);
  await LiveViewers.add(id, "crashed", { id: own.declarant.id, name: "Gone" });
  await one.live.check();
  await sees(admin, [own.admin.id, own.declarant.id]);

  const entry = JSON.stringify({ connectionId: "crashed", id: own.declarant.id, name: "Gone" });
  await getRedis().zadd(`viewers:${id}`, Date.now() - 1, entry);
  await one.live.check();
  await sees(admin, [own.admin.id]);
});

test("a connection needs a working session, and ends with it", async () => {
  const wrong = await connect(one, "wrong");
  await until(() => wrong.closeCode() === 4401, "a wrong token was accepted");

  const early = new WebSocket(`ws://127.0.0.1:${one.port}/api/live`);
  open.push(early);
  const code = new Promise((resolve) => early.once("close", resolve));
  early.once("open", () => early.send(JSON.stringify({ type: "view", declarationId: 1 })));
  assert.equal(await code, 4401);

  const org = await setUp();
  const page = await connect(two, org.declarant.token);
  await two.live.check();
  assert.equal(page.closeCode(), null);
  await one.call("POST", "auth/logout", { token: org.declarant.token });
  await two.live.check();
  await until(() => page.closeCode() === 4401, "still open after signing out");
});

test("a new password closes the live connections of the ended sessions at once", async () => {
  const org = await setUp();
  const { email } = await prisma.user.findUniqueOrThrow({ where: { id: org.admin.id } });
  const elsewhere = (await two.login(email)).accessToken;
  const pages = [await connect(one, elsewhere), await connect(two, elsewhere)];
  const current = await connect(two, org.admin.token);
  const declarant = await connect(two, org.declarant.token);

  const setPassword = (id: number) =>
    one.call("PUT", `users/update/${id}`, { token: org.admin.token, body: { password: "Different123!" } });

  // Nothing calls check() here: the message alone has to close them
  assert.equal((await setPassword(org.admin.id)).status, 200);
  for (const page of pages) await until(() => page.closeCode() === 4401, "still open");
  assert.equal(declarant.closeCode(), null);

  assert.equal((await setPassword(org.declarant.id)).status, 200);
  await until(() => declarant.closeCode() === 4401, "still open");
  assert.equal(current.closeCode(), null, "the session that made the change stays");
});

test("new deadlines ask the pages of the organisation to read again", async () => {
  const page = await connect(two, own.broker.token);
  const foreign = await connect(two, other.admin.token);
  await add(own);
  const { status, text } = await one.call("PUT", "settings/update", {
    token: own.admin.token,
    body: { timezone: "UTC", baseCurrency: "EUR", lodgementLeadDays: 3 },
  });
  assert.equal(status, 200, text);
  await until(() => page.messages.some(({ type }) => type === "refresh"), "no refresh");
  assert.ok(!foreign.messages.some(({ type }) => type === "refresh"));
});
