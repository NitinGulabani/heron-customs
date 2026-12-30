import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { prisma } from "@/db";
import { UserRepository } from "@/repositories/user";
import { createOrganisation, createUser, PASSWORD, startApi } from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;
let own: Awaited<ReturnType<typeof createOrganisation>>;
let other: Awaited<ReturnType<typeof createOrganisation>>;
let token: string;

before(async () => {
  api = await startApi();
  own = await createOrganisation();
  other = await createOrganisation();
  token = (await api.login(own.admin.email)).accessToken;
});

after(() => api.stop());

test("an admin can open a user in their own organisation", async () => {
  const res = await api.call("GET", `users/detail/${own.admin.id}`, { token });
  assert.equal(res.status, 200);
  assert.equal(res.json.data.email, own.admin.email);
});

test("an admin cannot read, change or remove another organisation's user", async () => {
  const id = other.admin.id;
  const results = [
    await api.call("GET", `users/detail/${id}`, { token }),
    await api.call("PUT", `users/update/${id}`, { token, body: { name: "Hacked" } }),
    await api.call("PUT", `users/status/${id}`, { token, body: { isActive: false } }),
    await api.call("DELETE", `users/remove/${id}`, { token }),
  ];

  for (const res of results) {
    assert.equal(res.status, 404);
    assert.equal(res.json.message, "User not found");
  }

  const untouched = await prisma.user.findUniqueOrThrow({ where: { id } });
  assert.equal(untouched.name, other.admin.name);
  assert.equal(untouched.isActive, true);
});

test("lists only contain the admin's own organisation", async () => {
  for (const path of ["users/list", "users/search?search=Test"]) {
    const { json } = await api.call("GET", path, { token });
    assert.deepEqual(json.data.map((user: { id: number }) => user.id), [own.admin.id]);
  }
});

test("query filters cannot replace the organisation condition", async () => {
  const result = await UserRepository.find({
    condition: { organisationId: own.organisation.id },
    query: { organisationId: other.organisation.id },
  });
  assert.equal(result.total, 0);
});

test("user responses never contain a password hash", async () => {
  const created = await api.call("POST", "users/create", {
    token,
    body: {
      name: "New user",
      email: `${randomUUID()}@example.test`,
      password: PASSWORD,
      role: "BROKER",
      timezone: "UTC",
    },
  });
  assert.equal(created.status, 201);
  const { id } = created.json.data;

  const responses = [
    created,
    await api.call("PUT", `users/update/${id}`, {
      token,
      body: { name: "Renamed", password: "Different123!" },
    }),
    await api.call("PUT", `users/status/${id}`, { token, body: { isActive: false } }),
    await api.call("GET", `users/detail/${id}`, { token }),
    await api.call("GET", "users/list", { token }),
    await api.call("DELETE", `users/remove/${id}`, { token }),
  ];

  for (const res of responses) {
    assert.ok(res.status < 300, res.text);
    assert.doesNotMatch(res.text, /passwordHash|\$2[aby]\$/);
  }
});

test("an admin can deactivate someone who is signed in, which ends their access", async () => {
  const broker = await createUser(own.organisation.id, "BROKER");
  const session = await api.login(broker.email);

  const res = await api.call("PUT", `users/status/${broker.id}`, {
    token,
    body: { isActive: false },
  });

  assert.equal(res.status, 200);
  assert.equal((await api.call("GET", "auth/me", { token: session.accessToken })).status, 401);
});

test("an admin cannot lock themselves out", async () => {
  const id = own.admin.id;
  const results = [
    await api.call("PUT", `users/status/${id}`, { token, body: { isActive: false } }),
    await api.call("PUT", `users/update/${id}`, { token, body: { role: "BROKER" } }),
    await api.call("DELETE", `users/remove/${id}`, { token }),
  ];

  assert.deepEqual(results.map((res) => res.status), [400, 400, 400]);
});
