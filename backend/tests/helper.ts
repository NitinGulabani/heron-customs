import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import app from "@/app";
import { prisma } from "@/db";
import { hashPassword } from "@/lib/generator";

if (!new URL(process.env.DATABASE_URL ?? "").pathname.endsWith("_test")) {
  throw new Error("Tests write data: DATABASE_URL must name a *_test database");
}

const PASSWORD = "Password123!";

const startApi = async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;

  const call = async (
    method: string,
    path: string,
    { token, body }: { token?: string; body?: object } = {},
  ) => {
    const res = await fetch(`http://127.0.0.1:${port}/api/${path}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, text, json: JSON.parse(text) };
  };

  const login = async (email: string) => {
    const { json } = await call("POST", "auth/login", {
      body: { email, password: PASSWORD },
    });
    return json.tokens as { accessToken: string; refreshToken: string };
  };

  const stop = async () => {
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
    await prisma.$disconnect();
  };

  return { call, login, stop };
};

const createOrganisation = async () => {
  const key = randomUUID();
  const organisation = await prisma.organisation.create({
    data: { name: `Test ${key}`, timezone: "UTC", baseCurrency: "EUR" },
  });
  const admin = await prisma.user.create({
    data: {
      organisationId: organisation.id,
      email: `admin-${key}@example.test`,
      name: "Test admin",
      role: "ADMIN",
      timezone: "UTC",
      passwordHash: await hashPassword(PASSWORD, 4),
    },
  });
  return { organisation, admin };
};

export { PASSWORD, startApi, createOrganisation };
