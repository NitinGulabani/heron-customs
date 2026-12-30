import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { DeclarationStatus } from "@/generated/prisma/client";
import { prisma } from "@/db";
import { getDeadlineMark } from "@/lib/datetime";
import { DeclarationCustomsService } from "@/services/declaration";
import {
  createDeclaration,
  createImporter,
  createOrganisation,
  createPort,
  createUser,
  startApi,
} from "./helper";

const HOUR = 60 * 60 * 1000;
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR);

let api: Awaited<ReturnType<typeof startApi>>;

const setUp = async () => {
  const { organisation, admin } = await createOrganisation();
  const organisationId = organisation.id;
  const token = async (email: string) => (await api.login(email)).accessToken;

  return {
    organisationId,
    importerId: (await createImporter(organisationId)).id,
    portId: (await createPort(organisationId)).id,
    adminUser: admin,
    admin: await token(admin.email),
    declarant: await token((await createUser(organisationId, "DECLARANT")).email),
    broker: await token((await createUser(organisationId, "BROKER")).email),
  };
};

type Org = Awaited<ReturnType<typeof setUp>>;
type Values = Omit<Parameters<typeof createDeclaration>[0], "organisationId" | "importerId" | "portId">;

let own: Org;
let other: Org;

before(async () => {
  api = await startApi();
  own = await setUp();
  other = await setUp();
});

after(() => api.stop());

const add = ({ organisationId, importerId, portId }: Org, values: Values = {}) =>
  createDeclaration({ organisationId, importerId, portId, status: "APPROVED", ...values });

const act = (action: string, id: number, token: string, body: object) =>
  api.call("POST", `declarations/${action}/${id}`, { token, body });

let numbers = 0;
const nextNumber = () => `LRN-${(numbers += 1)}`;

test("an Admin lodges, holds and clears, and every step is in the history and the audit log", async () => {
  const { id } = await add(own);
  const lodgementNumber = nextNumber();

  const lodged = await act("lodge", id, own.admin, { version: 1, lodgementNumber: ` ${lodgementNumber} ` });
  assert.equal(lodged.status, 200, lodged.text);
  assert.equal(lodged.json.data.status, "LODGED");
  assert.equal(lodged.json.data.lodgementNumber, lodgementNumber);
  assert.ok(lodged.json.data.lodgedAt);
  assert.equal(lodged.json.data.version, 2);

  const held = await act("hold", id, own.admin, { version: 2, reason: "Inspection" });
  assert.equal(held.json.data.status, "HELD", held.text);
  assert.equal(held.json.data.holdReason, "Inspection");
  assert.ok(held.json.data.heldAt);

  const again = await act("hold", id, own.admin, { version: 3, reason: "Missing papers" });
  assert.equal(again.json.data.holdReason, "Missing papers", again.text);

  const cleared = await act("clear", id, own.admin, { version: 4, reference: "CLR-1" });
  assert.equal(cleared.json.data.status, "CLEARED", cleared.text);
  assert.equal(cleared.json.data.clearanceReference, "CLR-1");
  assert.ok(cleared.json.data.clearedAt);
  assert.equal(cleared.json.data.holdReason, "Missing papers", "the hold stays visible");
  assert.equal(cleared.json.data.version, 5);

  type Step = { action: string; status: string | null; comment: string | null; reference: string | null };
  assert.deepEqual(
    cleared.json.data.history.map(({ action, status, comment, reference }: Step) => [
      action, status, comment, reference,
    ]),
    [
      ["lodged", "LODGED", null, lodgementNumber],
      ["held", "HELD", "Inspection", null],
      ["held", null, "Missing papers", null],
      ["cleared", "CLEARED", null, "CLR-1"],
    ],
  );

  const audit = await prisma.auditLog.findMany({ where: { declarationId: id }, orderBy: { id: "asc" } });
  assert.deepEqual(audit.map(({ changes }) => changes), [
    { status: ["APPROVED", "LODGED"], lodgementNumber: [null, lodgementNumber] },
    { status: ["LODGED", "HELD"], holdReason: [null, "Inspection"] },
    { holdReason: ["Inspection", "Missing papers"] },
    { status: ["HELD", "CLEARED"], clearanceReference: [null, "CLR-1"] },
  ]);
  assert.ok(audit.every(({ userId }) => userId === own.adminUser.id));
});

test("a declaration can be cleared without a hold", async () => {
  const { id } = await add(own, { status: "LODGED", lodgedAt: new Date() });
  const res = await act("clear", id, own.admin, { version: 1, reference: "CLR-2" });
  assert.equal(res.json.data.status, "CLEARED", res.text);
});

test("each step is only possible in the right state, and Cleared is final", async () => {
  const allowed: Record<string, DeclarationStatus[]> = {
    lodge: ["APPROVED"],
    hold: ["LODGED", "HELD"],
    clear: ["LODGED", "HELD"],
  };
  const all: DeclarationStatus[] = [
    "RECEIVED", "IN_REVIEW", "RETURNED", "REJECTED", "APPROVED", "LODGED", "HELD", "CLEARED",
  ];

  for (const [action, states] of Object.entries(allowed)) {
    for (const status of all) {
      const { id } = await add(own, { status });
      const body = {
        lodge: { lodgementNumber: nextNumber() },
        hold: { reason: "Why" },
        clear: { reference: "CLR" },
      }[action];
      const res = await act(action, id, own.admin, { version: 1, ...body });
      assert.equal(res.status, states.includes(status) ? 200 : 409, `${action} when ${status}`);

      if (res.status === 409) {
        const saved = await prisma.declaration.findUniqueOrThrow({ where: { id } });
        assert.deepEqual([saved.status, saved.version], [status, 1]);
        assert.equal(await prisma.auditLog.count({ where: { declarationId: id } }), 0);
      }
    }
  }
});

test("a lodgement number is used once in an organisation", async () => {
  const lodgementNumber = nextNumber();
  const first = await add(own);
  const second = await add(own);
  const foreign = await add(other);

  assert.equal((await act("lodge", first.id, own.admin, { version: 1, lodgementNumber })).status, 200);

  const taken = await act("lodge", second.id, own.admin, { version: 1, lodgementNumber });
  assert.equal(taken.status, 409);
  assert.match(taken.json.errors.lodgementNumber, /already used/);
  const saved = await prisma.declaration.findUniqueOrThrow({ where: { id: second.id } });
  assert.deepEqual([saved.status, saved.version, saved.lodgedAt], ["APPROVED", 1, null]);

  assert.equal((await act("lodge", foreign.id, other.admin, { version: 1, lodgementNumber })).status, 200);
});

test("the same number on two declarations at once is only saved once", async () => {
  const lodgementNumber = nextNumber();
  const both = [await add(own), await add(own)];
  const results = await Promise.all(
    both.map(({ id }) => act("lodge", id, own.admin, { version: 1, lodgementNumber })),
  );
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
});

test("an old version is refused, also when two people act at once", async () => {
  const { id } = await add(own, { status: "LODGED", lodgedAt: new Date() });
  assert.equal((await act("hold", id, own.admin, { version: 9, reason: "Why" })).status, 409);
  assert.equal(await prisma.email.count({ where: { declarationId: id } }), 0);

  const results = await Promise.all([
    act("hold", id, own.admin, { version: 1, reason: "Why" }),
    act("clear", id, own.admin, { version: 1, reference: "CLR" }),
  ]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
});

test("only Admins of the same organisation can record customs steps", async () => {
  const steps = [
    ["lodge", { lodgementNumber: nextNumber() }],
    ["hold", { reason: "Why" }],
    ["clear", { reference: "CLR" }],
  ] as const;
  const { id } = await add(own);

  for (const [action, body] of steps) {
    for (const token of [own.declarant, own.broker]) {
      assert.equal((await act(action, id, token, { version: 1, ...body })).status, 403);
    }
    assert.equal((await act(action, id, other.admin, { version: 1, ...body })).status, 404);
  }
});

test("the number, the reason and the reference are needed", async () => {
  const { id } = await add(own);
  for (const [action, field] of [
    ["lodge", "lodgementNumber"],
    ["hold", "reason"],
    ["clear", "reference"],
  ]) {
    const res = await act(action, id, own.admin, { version: 1, [field]: "  " });
    assert.equal(res.status, 422);
    assert.ok(res.json.errors[field]);
  }
  assert.equal((await act("lodge", id, own.admin, { lodgementNumber: "X" })).status, 422, "no version");
});

test("every active Admin is emailed about a hold, and nobody else", async () => {
  const org = await setUp();
  const admin2 = await createUser(org.organisationId, "ADMIN");
  const inactive = await createUser(org.organisationId, "ADMIN");
  await prisma.user.update({ where: { id: inactive.id }, data: { isActive: false } });
  const { id } = await add(org);
  const emails = () => prisma.email.findMany({ where: { declarationId: id } });

  await act("lodge", id, org.admin, { version: 1, lodgementNumber: nextNumber() });
  assert.equal((await emails()).length, 0);

  await act("hold", id, org.admin, { version: 2, reason: "Certificate of origin" });
  const sent = await emails();
  assert.deepEqual(
    sent.map(({ recipient }) => recipient).sort(),
    [org.adminUser.email, admin2.email].sort(),
  );
  assert.match(sent[0].subject, /on hold/);
  assert.match(sent[0].body, /Certificate of origin/);
  assert.match(sent[0].body, new RegExp(`/user/admin/declarations/view/${id}`));

  await act("clear", id, org.admin, { version: 3, reference: "CLR" });
  assert.equal((await emails()).length, 2);
});

test("the service also works for an API key", async () => {
  const { id } = await add(own, { status: "LODGED", lodgedAt: new Date() });
  const { organisationId } = own;
  const key = await prisma.apiKey.create({
    data: {
      organisationId,
      name: "Forwarder",
      prefix: "test",
      keyHash: String(id).padStart(64, "0"),
      access: "READ_WRITE",
    },
  });

  const actor = { organisationId, name: key.name, apiKeyId: key.id };
  await DeclarationCustomsService.hold({ id, version: 1, reason: "Why", actor });
  const [entry] = await prisma.auditLog.findMany({ where: { declarationId: id } });
  assert.deepEqual([entry.action, entry.userId, entry.apiKeyId], ["held", null, key.id]);

  const foreign = { ...actor, organisationId: other.organisationId };
  await assert.rejects(
    DeclarationCustomsService.clear({ id, version: 2, reference: "CLR", actor: foreign }),
    /not found/,
  );
});

test("deadline marks change exactly at 24 hours and at the deadline", () => {
  const now = new Date("2026-12-04T15:00:00.000Z");
  const deadline = (milliseconds: number) => new Date(now.getTime() + milliseconds);
  const mark = (milliseconds: number, status: DeclarationStatus = "APPROVED", lodgedAt: Date | null = null) =>
    getDeadlineMark({ status, deadlineAt: deadline(milliseconds), lodgedAt }, now);

  assert.equal(mark(24 * HOUR + 1), null);
  assert.equal(mark(24 * HOUR), "DUE_SOON");
  assert.equal(mark(0), "DUE_SOON");
  assert.equal(mark(-1), "LATE");
  assert.equal(mark(-1, "RECEIVED"), "LATE");
  assert.equal(mark(-1, "REJECTED"), null);
  assert.equal(mark(HOUR, "REJECTED"), null);

  // Lodged: only the moment of lodging counts
  const lodgedAt = deadline(-10 * HOUR);
  for (const status of ["LODGED", "HELD", "CLEARED"] as const) {
    assert.equal(mark(-11 * HOUR, status, lodgedAt), "LATE");
    assert.equal(mark(-9 * HOUR, status, lodgedAt), null);
    assert.equal(mark(HOUR, status, lodgedAt), null);
  }
});

test("the list and the detail show the marks, and a late lodgement stays Late", async () => {
  const org = await setUp();
  const soon = await add(org, { deadlineAt: inHours(5) });
  const late = await add(org, { deadlineAt: inHours(-5) });
  const later = await add(org, { deadlineAt: inHours(50) });
  const rejected = await add(org, { deadlineAt: inHours(-5), status: "REJECTED" });

  const check = async (expected: [number, string | null][]) => {
    const { json } = await api.call("GET", "declarations/list", { token: org.admin });
    const marks = new Map(json.data.map((row: { id: number; mark: string }) => [row.id, row.mark]));
    for (const [id, mark] of expected) {
      assert.equal(marks.get(id), mark);
      const detail = await api.call("GET", `declarations/detail/${id}`, { token: org.admin });
      assert.equal(detail.json.data.mark, mark);
    }
  };

  await check([[soon.id, "DUE_SOON"], [late.id, "LATE"], [later.id, null], [rejected.id, null]]);
  for (const { id } of [soon, late]) {
    const res = await act("lodge", id, org.admin, { version: 1, lodgementNumber: nextNumber() });
    assert.equal(res.status, 200, res.text);
  }
  await act("clear", late.id, org.admin, { version: 2, reference: "CLR" });
  await check([[soon.id, null], [late.id, "LATE"]]);
});
