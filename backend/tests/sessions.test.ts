import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createOrganisation, startApi } from "./helper";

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
