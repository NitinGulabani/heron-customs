import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { getRedis } from "@/redis";
import { hashToken } from "@/lib/generator";
import { createOrganisation, PASSWORD, startApi } from "./helper";

type Api = Awaited<ReturnType<typeof startApi>>;

// Two copies of the API, which share the count through Redis
let one: Api;
let two: Api;

before(async () => {
  one = await startApi();
  two = await startApi();
});

after(async () => {
  await two.stop();
  await one.stop();
});

const newEmail = async () => (await createOrganisation()).admin.email;

type Try = { api?: Api; password?: string; ip?: string; path?: string };

// nginx puts the address it sees at the end of X-Forwarded-For
const signIn = (email: string, { api = one, password = "Wrong-pass1", ip = "203.0.113.7", path = "auth" }: Try = {}) =>
  api.call("POST", `${path}/login`, { body: { email, password }, forwardedFor: ip });

const fail = async (email: string, times: number, options: Try = {}) => {
  for (let count = 0; count < times; count += 1) {
    const res = await signIn(email, { ...options, api: count % 2 ? two : one });
    assert.equal(res.status, 401, res.text);
    assert.equal(res.json.message, "Invalid email or password");
  }
};

test("five wrong passwords block that email and address on every API copy", async () => {
  const email = await newEmail();
  await fail(email, 5);

  for (const api of [one, two]) {
    for (const path of ["auth", "admin/auth"]) {
      const res = await signIn(email, { api, path, password: PASSWORD });
      assert.equal(res.status, 429, `${path}: ${res.text}`);
      assert.equal(res.json.message, "Too many wrong passwords. Try again in 15 minutes.");
    }
  }
  assert.equal((await signIn(email.toUpperCase(), { password: PASSWORD })).status, 429);

  // Someone else is not locked out
  assert.equal((await signIn(email, { password: PASSWORD, ip: "203.0.113.8" })).status, 200);
  assert.equal((await signIn(await newEmail(), { password: PASSWORD })).status, 200);
});

test("a made-up X-Forwarded-For does not avoid the block", async () => {
  const email = await newEmail();
  for (let count = 0; count < 5; count += 1) {
    assert.equal((await signIn(email, { ip: `198.51.100.${count}, 203.0.113.7` })).status, 401);
  }
  const res = await signIn(email, { password: PASSWORD, ip: "198.51.100.99, 203.0.113.7" });
  assert.equal(res.status, 429);
});

test("an unknown email gets the same answers as a known one", async () => {
  const known = await newEmail();
  const unknown = `${randomUUID()}@example.test`;
  const answers = async (email: string) => {
    const texts: string[] = [];
    for (let count = 0; count < 7; count += 1) {
      const { status, text } = await signIn(email);
      texts.push(`${status} ${text}`);
    }
    return texts;
  };
  const expected = await answers(known);
  assert.ok(expected[4].startsWith("401") && expected[5].startsWith("429"), expected.join());
  assert.deepEqual(await answers(unknown), expected);
});

test("signing in clears the count, and right passwords are never counted", async () => {
  const email = await newEmail();
  for (let round = 0; round < 2; round += 1) {
    await fail(email, 4);
    assert.equal((await signIn(email, { password: PASSWORD })).status, 200);
  }
  const many = await Promise.all(
    Array.from({ length: 12 }, (_, index) => signIn(email, { api: index % 2 ? two : one, password: PASSWORD })),
  );
  assert.deepEqual([...new Set(many.map(({ status }) => status))], [200]);
});

test("many tries at once get no more than five answers", async () => {
  const email = await newEmail();
  const tries = await Promise.all(
    Array.from({ length: 20 }, (_, index) => signIn(email, { api: index % 2 ? two : one })),
  );
  const count = (wanted: number) => tries.filter(({ status }) => status === wanted).length;
  assert.deepEqual([count(401), count(429)], [5, 15]);
});

test("the block ends after 15 minutes", async () => {
  const email = await newEmail();
  await fail(email, 5);
  const key = `login-failures:${hashToken(`${email} 203.0.113.7`)}`;
  const left = await getRedis().ttl(key);
  assert.ok(left > 890 && left <= 900, `${left} seconds`);

  await getRedis().pexpire(key, 1);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal((await signIn(email, { password: PASSWORD })).status, 200);
});
