import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createOrganisation, createUser, PASSWORD, startApi } from "./helper";

let api: Awaited<ReturnType<typeof startApi>>;
let email: string;

before(async () => {
  api = await startApi();
  email = (await createOrganisation()).admin.email;
});

after(() => api.stop());

const me = async (token: string) => (await api.call("GET", "auth/me", { token })).status;
const refresh = (refreshToken: string) =>
  api.call("POST", "auth/refresh-token", { body: { refreshToken } });

test("logging out ends the access and refresh tokens of that sign-in only", async () => {
  const first = await api.login(email);
  const second = await api.login(email);

  const res = await api.call("POST", "auth/logout", { token: first.accessToken });
  assert.equal(res.status, 200);

  assert.equal(await me(first.accessToken), 401);
  assert.equal((await refresh(first.refreshToken)).status, 401);
  assert.equal(await me(second.accessToken), 200);
  assert.equal((await refresh(second.refreshToken)).status, 200);
});

test("logging out after a refresh also ends the older tokens", async () => {
  const original = await api.login(email);
  const { tokens } = (await refresh(original.refreshToken)).json;

  assert.equal((await refresh(original.refreshToken)).status, 401);
  await api.call("POST", "auth/logout", { token: tokens.accessToken });

  assert.equal(await me(original.accessToken), 401);
  assert.equal(await me(tokens.accessToken), 401);
  assert.equal((await refresh(tokens.refreshToken)).status, 401);
});

test("removing a session from the list ends that sign-in", async () => {
  const owner = await createOrganisation();
  const removed = await api.login(owner.admin.email);
  const list = await api.call("GET", "sessions/list", { token: removed.accessToken });
  assert.equal(list.status, 200);
  assert.equal(list.json.data.length, 2);

  const kept = await api.login(owner.admin.email);
  const res = await api.call("DELETE", `sessions/remove/${list.json.data[0].tokenHash}`, {
    token: kept.accessToken,
  });
  assert.equal(res.status, 200);
  assert.equal(await me(removed.accessToken), 401);
  assert.equal((await refresh(removed.refreshToken)).status, 401);
  assert.equal(await me(kept.accessToken), 200);
});

const setPassword = async (id: number, password: string | undefined, token: string) => {
  const body = { name: "Renamed", ...(password ? { password } : {}) };
  const res = await api.call("PUT", `users/update/${id}`, { token, body });
  assert.equal(res.status, 200, res.text);
};

test("a new password ends every session of that user, and nobody else's", async () => {
  const { organisation, admin } = await createOrganisation();
  const user = await createUser(organisation.id, "DECLARANT");
  const colleague = await createUser(organisation.id, "DECLARANT");
  const { accessToken } = await api.login(admin.email);
  const sessions = [await api.login(user.email), await api.login(user.email)];
  const other = await api.login(colleague.email);

  await setPassword(user.id, undefined, accessToken);
  assert.equal(await me(sessions[0].accessToken), 200, "other changes keep the sessions");

  await setPassword(user.id, "Different123!", accessToken);
  for (const session of sessions) {
    assert.equal(await me(session.accessToken), 401);
    assert.equal((await refresh(session.refreshToken)).status, 401);
  }
  assert.equal(await me(other.accessToken), 200);
  assert.equal(await me(accessToken), 200);

  const signIn = (password: string) =>
    api.call("POST", "auth/login", { body: { email: user.email, password } });
  assert.equal((await signIn(PASSWORD)).status, 401);
  assert.equal((await signIn("Different123!")).status, 200);
});

test("changing your own password keeps only the current session", async () => {
  const { admin } = await createOrganisation();
  const current = await api.login(admin.email);
  const elsewhere = await api.login(admin.email);

  await setPassword(admin.id, "Different123!", current.accessToken);
  assert.equal(await me(current.accessToken), 200);
  assert.equal((await refresh(current.refreshToken)).status, 200);
  assert.equal(await me(elsewhere.accessToken), 401);
  assert.equal((await refresh(elsewhere.refreshToken)).status, 401);
});

test("a refresh or sign-in during a password change leaves no old session", async () => {
  const { organisation, admin } = await createOrganisation();
  const { accessToken } = await api.login(admin.email);

  for (let round = 0; round < 5; round += 1) {
    const user = await createUser(organisation.id, "BROKER");
    const session = await api.login(user.email);
    // The hash of the new password takes a while, so the others start at different moments
    const change = setPassword(user.id, "Different123!", accessToken);
    const tries = [];
    for (let count = 0; count < 12; count += 1) {
      tries.push(api.call("POST", "auth/login", { body: { email: user.email, password: PASSWORD } }));
      if (count === 6) tries.push(refresh(session.refreshToken));
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    const answers = await Promise.all(tries);
    await change;
    for (const { status, json } of answers) {
      if (status === 200) assert.equal(await me(json.tokens.accessToken), 401);
    }
  }
});
