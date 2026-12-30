import assert from "node:assert/strict";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { config } from "@/config";
import { prisma } from "@/db";
import { EmailService } from "@/services/email";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
} from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const person = async ({ id, email, name }: { id: number; email: string; name: string }) => ({
    id,
    email,
    name,
    token: (await api.login(email)).accessToken,
  });
  const add = async (role: "ADMIN" | "BROKER" | "DECLARANT") =>
    person(await createUser(organisationId, role));

  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    admin: await person(admin),
    admin2: await add("ADMIN"),
    declarant: await add("DECLARANT"),
    broker: await add("BROKER"),
    broker2: await add("BROKER"),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
type Values = Omit<Parameters<typeof createDeclaration>[0], "organisationId" | "importerId" | "portId">;

let other: Org;

before(async () => {
  api = await startApi();
  other = await setUp();
});

after(() => api.stop());

const ready = ({ organisationId, importerId, portId }: Org, values: Values = {}) =>
  createDeclaration({ organisationId, importerId, portId, ...values });

const act = (action: string, id: number, token: string, body: object) =>
  api.call("POST", `declarations/${action}/${id}`, { token, body });

const submit = (id: number, token: string, version = 1) => act("submit", id, token, { version });

const detail = async (id: number, token: string) =>
  (await api.call("GET", `declarations/detail/${id}`, { token })).json.data;

const addRule = (organisationId: number, data: object = {}) =>
  prisma.approvalRule.create({
    data: {
      organisationId,
      name: "Everything",
      position: 1,
      matchType: "AND",
      conditions: [{ field: "VALUE", operator: "GREATER_THAN", value: "0" }],
      outcome: "REQUIRE_APPROVALS",
      requiredApprovals: 2,
      approverGroup: "ALL_BROKERS",
      priority: "HIGH",
      ...data,
    },
  });

const emailsFor = (declarationId: number) =>
  prisma.email.findMany({ where: { declarationId }, orderBy: { id: "asc" } });

test("without a matching rule, one Broker approves at Normal priority", async () => {
  const org = await setUp();
  const { id } = await ready(org);

  const sent = await submit(id, org.declarant.token);
  assert.equal(sent.status, 200, sent.text);
  const { data } = sent.json;
  assert.equal(data.status, "IN_REVIEW");
  assert.equal(data.ruleName, null);
  assert.equal(data.requiredApprovals, 1);
  assert.equal(data.priority, "NORMAL");
  assert.equal(data.version, 2);
  assert.deepEqual([data.exchangeRate, data.baseValue, data.baseCurrency], ["1", "1000", "EUR"]);
  assert.deepEqual(
    data.reviews.map((review: { user: { id: number } }) => review.user.id).sort(),
    [org.broker.id, org.broker2.id].sort(),
  );

  const approved = await act("approve", id, org.broker.token, { version: 2, comment: "Fine" });
  assert.equal(approved.status, 200, approved.text);
  assert.equal(approved.json.data.status, "APPROVED");
  assert.deepEqual(
    approved.json.data.history.map((entry: { action: string; status: string }) => [entry.action, entry.status]),
    [["submitted", "IN_REVIEW"], ["approved", "APPROVED"]],
  );
  assert.equal(approved.json.data.history[1].userName, org.broker.name);
  assert.equal(await prisma.auditLog.count({ where: { declarationId: id } }), 2);
});

test("the value is converted exactly, with the rate of the invoice month", async () => {
  const org = await setUp();
  await prisma.exchangeRate.createMany({
    data: [
      { organisationId: org.organisationId, currency: "USD", month: "2026-10", rate: "0.86125001" },
      { organisationId: org.organisationId, currency: "USD", month: "2026-11", rate: "9" },
    ],
  });
  const { id } = await ready(org, { currency: "USD", totalValue: "1234567890123.45" });

  const { json } = await submit(id, org.declarant.token);
  assert.equal(json.data.exchangeRate, "0.86125001");
  // Whole numbers only, so that this cannot round like a float
  const product = 123456789012345n * 86125001n;
  const cents = (product + 50000000n) / 100000000n;
  assert.equal(json.data.baseValue, `${cents / 100n}.${cents % 100n}`.replace(/0$/, ""));
});

test("a missing rate refuses the submission, but not for the base currency", async () => {
  const org = await setUp();
  await prisma.exchangeRate.create({
    data: { organisationId: org.organisationId, currency: "USD", month: "2026-11", rate: "0.86" },
  });
  // Another organisation's rate does not help
  await prisma.exchangeRate.create({
    data: { organisationId: other.organisationId, currency: "USD", month: "2026-10", rate: "0.86" },
  });

  const { id } = await ready(org, { currency: "USD" });
  const res = await submit(id, org.declarant.token);
  assert.equal(res.status, 422);
  assert.equal(res.json.message, "There is no USD exchange rate for October 2026. Ask an Admin to add it.");
  assert.equal((await detail(id, org.declarant.token)).status, "RECEIVED");

  const base = await ready(org, { currency: "EUR" });
  assert.equal((await submit(base.id, org.declarant.token)).status, 200);
});

test("the net weight can be as much as the gross weight, but not more", async () => {
  const org = await setUp();
  const lines = [{ netWeightKg: "60.001" }, { netWeightKg: "40" }];

  const heavy = await ready(org, { grossWeightKg: "100", lines });
  const res = await submit(heavy.id, org.declarant.token);
  assert.equal(res.status, 422);
  assert.match(res.json.errors.grossWeightKg, /100\.001 kg.*100\.000 kg/);

  const equal = await ready(org, { grossWeightKg: "100.001", lines });
  assert.equal((await submit(equal.id, org.declarant.token)).status, 200);
});

test("missing values and unconfirmed lines are all named", async () => {
  const org = await setUp();
  const { id } = await ready(org, {
    currency: null,
    lines: [{ hsCode: null, confirmed: false }, { netWeightKg: null }, {}],
  });
  await prisma.declaration.update({
    where: { id },
    data: { exporterName: null, invoiceNumber: null, invoiceDate: null, totalValue: null, grossWeightKg: null, originCountry: null },
  });

  const res = await submit(id, org.declarant.token);
  assert.equal(res.status, 422);
  assert.deepEqual(Object.keys(res.json.errors).sort(), [
    "currency", "exporterName", "grossWeightKg", "invoiceDate", "invoiceNumber",
    "lines.0.confirmed", "lines.0.hsCode", "lines.1.netWeightKg", "originCountry", "totalValue",
  ]);
  assert.match(res.json.message, /Goods line 1 has no HS code/);

  const empty = await ready(org, { lines: [] });
  assert.ok((await submit(empty.id, org.declarant.token)).json.errors.lines);
});

test("nobody approves a declaration that they submitted, now or in an earlier round", async () => {
  const org = await setUp();
  await addRule(org.organisationId, { requiredApprovals: 1, approverGroup: "ALL_ADMINS" });
  const { id } = await ready(org);

  const sent = await submit(id, org.admin.token);
  assert.deepEqual(
    sent.json.data.reviews.map((review: { user: { id: number } }) => review.user.id),
    [org.admin2.id],
  );
  assert.equal((await act("approve", id, org.admin.token, { version: 2 })).status, 403);

  // Even with a review of their own, which the app never creates
  await prisma.reviewAssignment.create({
    data: { organisationId: org.organisationId, declarationId: id, userId: org.admin.id, round: 1 },
  });
  const own = await act("approve", id, org.admin.token, { version: 2 });
  assert.equal(own.status, 403);
  assert.match(own.json.message, /you submitted/);

  // The second Admin submits the next round, so nobody is left to approve
  assert.equal((await act("return", id, org.admin2.token, { version: 2, comment: "Why?" })).status, 200);
  const again = await submit(id, org.admin2.token, 3);
  assert.equal(again.status, 409);
  assert.match(again.json.message, /needs 1 approver, but nobody can approve this declaration/);
});

test("two approvals must come from two different people", async () => {
  const org = await setUp();
  await addRule(org.organisationId);
  const { id } = await ready(org);
  const sent = await submit(id, org.declarant.token);
  assert.equal(sent.json.data.ruleName, "Everything");
  assert.equal(sent.json.data.priority, "HIGH");

  const first = await act("approve", id, org.broker.token, { version: 2 });
  assert.equal(first.json.data.status, "IN_REVIEW");
  const twice = await act("approve", id, org.broker.token, { version: 3 });
  assert.equal(twice.status, 409);
  assert.match(twice.json.message, /already approved/);

  const second = await act("approve", id, org.broker2.token, { version: 3 });
  assert.equal(second.json.data.status, "APPROVED");
});

test("two approvals at once: one is saved and the other must reload", async () => {
  const org = await setUp();
  await addRule(org.organisationId);
  const { id } = await ready(org);
  await submit(id, org.declarant.token);

  const people = [org.broker, org.broker2];
  const results = await Promise.all(people.map(({ token }) => act("approve", id, token, { version: 2 })));
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);

  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id }, include: { reviews: true } });
  assert.equal(saved.status, "IN_REVIEW");
  assert.equal(saved.version, 3);
  assert.equal(saved.reviews.filter(({ decision }) => decision === "APPROVED").length, 1);

  const late = people[results.findIndex(({ status }) => status === 409)];
  const retry = await act("approve", id, late.token, { version: 3 });
  assert.equal(retry.json.data.status, "APPROVED");
});

test("approving and rejecting at once, or submitting twice, only happens once", async () => {
  const org = await setUp();
  const { id } = await ready(org);
  const sent = await Promise.all([submit(id, org.declarant.token), submit(id, org.admin.token)]);
  assert.deepEqual(sent.map(({ status }) => status).sort(), [200, 409]);

  const results = await Promise.all([
    act("approve", id, org.broker.token, { version: 2 }),
    act("reject", id, org.broker2.token, { version: 2, reason: "Wrong code" }),
  ]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
  assert.match(results.find(({ status }) => status === 409)?.json.message, /no longer waiting/);

  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id }, include: { reviews: true } });
  assert.equal(saved.reviewRound, 1);
  assert.equal(saved.version, 3);
  assert.equal(saved.reviews.filter(({ decision }) => decision !== "PENDING").length, 1);
});

test("many different declarations can be submitted at the same moment", async () => {
  const org = await setUp();
  const ids: number[] = [];
  for (let index = 0; index < 12; index += 1) ids.push((await ready(org)).id);

  for (const version of [1, 3]) {
    const sent = await Promise.all(ids.map((id) => submit(id, org.declarant.token, version)));
    assert.deepEqual([...new Set(sent.map(({ status }) => status))], [200]);
    const body = { version: version + 1, comment: "Again" };
    const back = await Promise.all(ids.map((id) => act("return", id, org.broker.token, body)));
    assert.deepEqual([...new Set(back.map(({ status }) => status))], [200]);
  }
});

test("returning needs a comment, and submitting again checks the rules again", async () => {
  const org = await setUp();
  const { id } = await ready(org);
  await submit(id, org.declarant.token);

  const empty = await act("return", id, org.broker.token, { version: 2, comment: "  " });
  assert.equal(empty.status, 422);
  assert.ok(empty.json.errors.comment);
  const returned = await act("return", id, org.broker.token, { version: 2, comment: "Check the origin" });
  assert.equal(returned.json.data.status, "RETURNED");

  await addRule(org.organisationId, {
    name: "Second only",
    requiredApprovals: 1,
    approverGroup: "NAMED_USERS",
    approverUserIds: [org.broker.id],
  });
  assert.equal((await submit(id, org.declarant.token, 2)).status, 409, "an old version");
  const again = await submit(id, org.declarant.token, 3);
  assert.equal(again.json.data.ruleName, "Second only");
  assert.equal(again.json.data.reviewRound, 2);

  // Asked in round 1, but not in round 2
  assert.equal(await detail(id, org.broker2.token), undefined);
  assert.equal((await act("approve", id, org.broker2.token, { version: 4 })).status, 404);
  assert.equal((await act("approve", id, org.broker.token, { version: 4 })).json.data.status, "APPROVED");
});

test("rejecting needs a reason and is final", async () => {
  const org = await setUp();
  const { id } = await ready(org);
  await submit(id, org.declarant.token);

  assert.equal((await act("reject", id, org.broker.token, { version: 2, reason: "" })).status, 422);
  const res = await act("reject", id, org.broker.token, { version: 2, reason: "Not allowed" });
  assert.equal(res.json.data.status, "REJECTED");
  assert.equal(res.json.data.rejectReason, "Not allowed");

  assert.equal((await submit(id, org.declarant.token, 3)).status, 409);
  assert.equal((await act("approve", id, org.broker2.token, { version: 3 })).status, 409);
});

test("submission is refused when there are too few approvers", async () => {
  const org = await setUp();
  await addRule(org.organisationId, { requiredApprovals: 3 });
  const { id } = await ready(org);
  const res = await submit(id, org.declarant.token);
  assert.equal(res.status, 409);
  assert.match(res.json.message, /"Everything" needs 3 different approvers, but only 2/);

  await prisma.approvalRule.updateMany({ where: { organisationId: org.organisationId }, data: { requiredApprovals: 2 } });
  await prisma.user.update({ where: { id: org.broker2.id }, data: { isActive: false } });
  assert.equal((await submit(id, org.declarant.token)).status, 409, "inactive users do not count");
});

test("an Admin can reassign a pending approval", async () => {
  const org = await setUp();
  await addRule(org.organisationId);
  const { id } = await ready(org);
  await submit(id, org.declarant.token);
  await act("approve", id, org.broker.token, { version: 2 });
  const added = await createUser(org.organisationId, "BROKER");
  const move = (body: object, token = org.admin.token) => act("reassign", id, token, { version: 3, ...body });

  const options = await api.call("GET", `declarations/approvers/${id}`, { token: org.admin.token });
  assert.deepEqual(
    options.json.data.map((person: { id: number }) => person.id).sort(),
    [org.broker2.id, added.id].sort(),
  );
  assert.doesNotMatch(options.text, /@example/);

  const change = { fromUserId: org.broker2.id, toUserId: added.id };
  assert.equal((await move(change, org.declarant.token)).status, 403);
  assert.equal((await move(change, other.admin.token)).status, 404);
  assert.equal((await move({ ...change, version: 2 })).status, 409);
  assert.equal((await move({ fromUserId: org.broker.id, toUserId: added.id })).status, 409, "already approved");
  for (const toUserId of [org.broker.id, org.declarant.id, org.admin2.id, other.broker.id]) {
    assert.equal((await move({ ...change, toUserId })).status, 422);
  }

  const moved = await move(change);
  assert.equal(moved.status, 200, moved.text);
  assert.equal((await act("approve", id, org.broker2.token, { version: 4 })).status, 404);
  const { accessToken } = await api.login(added.email);
  assert.equal((await act("approve", id, accessToken, { version: 4 })).json.data.status, "APPROVED");
  assert.ok((await emailsFor(id)).some(({ recipient }) => recipient === added.email));
});

test("reassigning to someone who is already asked cannot leave too few people", async () => {
  const org = await setUp();
  await addRule(org.organisationId);
  const change = { version: 2, fromUserId: org.broker.id, toUserId: org.broker2.id };

  const two = await ready(org);
  await submit(two.id, org.declarant.token);
  assert.equal((await act("reassign", two.id, org.admin.token, change)).status, 422);

  await prisma.approvalRule.deleteMany({ where: { organisationId: org.organisationId } });
  const one = await ready(org);
  await submit(one.id, org.declarant.token);
  assert.equal((await act("reassign", one.id, org.admin.token, change)).status, 200);
  assert.equal(await prisma.reviewAssignment.count({ where: { declarationId: one.id } }), 1);
});

test("roles, states and organisations are checked", async () => {
  const org = await setUp();
  const { id } = await ready(org);
  const decisions = [
    ["approve", { version: 2 }],
    ["return", { version: 2, comment: "Why?" }],
    ["reject", { version: 2, reason: "No" }],
  ] as const;

  assert.equal((await submit(id, org.broker.token)).status, 403);
  assert.equal((await submit(id, other.admin.token)).status, 404);
  for (const [action, body] of decisions) {
    assert.equal((await act(action, id, org.admin.token, body)).status, 409, "not in review yet");
  }

  await submit(id, org.declarant.token);
  for (const [action, body] of decisions) {
    assert.equal((await act(action, id, other.broker.token, body)).status, 404);
    assert.equal((await act(action, id, other.admin.token, body)).status, 404);
    assert.equal((await act(action, id, org.declarant.token, body)).status, 403);
    assert.equal((await act(action, id, org.admin.token, body)).status, 403, "no rule asked an Admin");
  }
  assert.equal((await api.call("GET", `declarations/approvers/${id}`, { token: other.admin.token })).status, 404);
  assert.equal((await submit(id, org.declarant.token, 2)).status, 409);
  assert.equal((await detail(id, org.declarant.token)).version, 2);
});

test("the right people are emailed, once each", async () => {
  const org = await setUp();
  const inactive = await createUser(org.organisationId, "BROKER");
  await prisma.user.update({ where: { id: inactive.id }, data: { isActive: false } });
  const { id } = await ready(org);

  assert.equal((await submit(id, org.declarant.token, 9)).status, 409);
  assert.equal((await emailsFor(id)).length, 0);
  await submit(id, org.declarant.token);
  assert.deepEqual(
    (await emailsFor(id)).map(({ recipient }) => recipient).sort(),
    [org.broker.email, org.broker2.email].sort(),
  );

  await act("return", id, org.broker.token, { version: 2, comment: "Check the origin" });
  const returned = (await emailsFor(id)).slice(2);
  assert.deepEqual(returned.map(({ recipient }) => recipient), [org.declarant.email]);
  assert.match(returned[0].body, /Check the origin/);

  await addRule(org.organisationId, {
    outcome: "AUTO_REJECT",
    rejectReason: "Forbidden goods",
    requiredApprovals: null,
    approverGroup: null,
    priority: null,
  });
  const rejected = await submit(id, org.admin.token, 3);
  assert.equal(rejected.json.data.status, "REJECTED");
  assert.equal(rejected.json.data.rejectReason, "Forbidden goods");
  const last = (await emailsFor(id)).slice(3);
  assert.deepEqual(last.map(({ recipient }) => recipient), [org.admin.email]);
  assert.match(last[0].body, /Forbidden goods/);
});

test("the worker sends an email once, and keeps it when the server is down", async () => {
  const org = await setUp();
  const { id } = await ready(org);
  await submit(id, org.declarant.token);
  const [email] = await emailsFor(id);

  const received: string[] = [];
  const server = createServer((socket) => {
    let isBody = false;
    let body = "";
    const reply = (line: string) => socket.write(`${line}\r\n`);
    reply("220 test");
    socket.on("data", (chunk) => {
      if (isBody) {
        body += chunk;
        if (!body.endsWith("\r\n.\r\n")) return;
        received.push(body);
        [isBody, body] = [false, ""];
        return reply("250 saved");
      }
      if (/^DATA/i.test(String(chunk))) {
        isBody = true;
        return reply("354 go on");
      }
      if (/^QUIT/i.test(String(chunk))) return socket.end("221 bye\r\n");
      return reply("250 ok");
    });
  });
  const listen = (port: number) => new Promise<void>((done) => server.listen(port, "127.0.0.1", done));
  await listen(0);
  const { port } = server.address() as AddressInfo;
  await new Promise((done) => server.close(done));
  config.mail.host = "127.0.0.1";
  config.mail.port = port;

  const find = () => prisma.email.findUniqueOrThrow({ where: { id: email.id } });
  await assert.rejects(EmailService.send(email.id));
  assert.deepEqual([(await find()).status, (await find()).attempts], ["PENDING", 1]);
  assert.ok((await find()).lastError);

  await listen(port);
  await EmailService.send(email.id);
  await EmailService.send(email.id);
  server.close();
  assert.equal((await find()).status, "DONE");
  assert.equal(received.length, 1);
  assert.ok(received[0].includes(email.recipient) && received[0].includes(`needs your approval`));
});
