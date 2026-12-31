import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { DeclarationStatus, Role } from "@/generated/prisma/client";
import app from "@/app";
import { closeQueue } from "@/queue";
import { prisma } from "@/db";
import { hashPassword } from "@/lib/generator";
import { startLive } from "@/services/live/gateway";

if (!new URL(process.env.DATABASE_URL ?? "").pathname.endsWith("_test")) {
  throw new Error("Tests write data: DATABASE_URL must name a *_test database");
}

const PASSWORD = "Password123!";

const startApi = async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  const live = startLive(server);

  const call = async (
    method: string,
    path: string,
    { token, body, form, text, forwardedFor }: {
      token?: string; body?: object; form?: FormData; text?: string; forwardedFor?: string;
    } = {},
  ) => {
    const res = await fetch(`http://127.0.0.1:${port}/api/${path}`, {
      method,
      headers: {
        ...(body || text ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: form ?? text ?? (body && JSON.stringify(body)),
    });
    const bytes = Buffer.from(await res.arrayBuffer());
    const answer = bytes.toString();
    const isJson = res.headers.get("content-type")?.includes("json");
    return { status: res.status, headers: res.headers, bytes, text: answer, json: isJson ? JSON.parse(answer) : null };
  };

  const login = async (email: string) => {
    const { json } = await call("POST", "auth/login", {
      body: { email, password: PASSWORD },
    });
    return json.tokens as { accessToken: string; refreshToken: string };
  };

  const stop = async () => {
    await live.stop();
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
    await closeQueue();
    await prisma.$disconnect();
  };

  return { call, login, stop, live, port };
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

const createUser = async (organisationId: number, role: Role) => {
  return prisma.user.create({
    data: {
      organisationId,
      email: `${role.toLowerCase()}-${randomUUID()}@example.test`,
      name: `Test ${role.toLowerCase()}`,
      role,
      timezone: "UTC",
      passwordHash: await hashPassword(PASSWORD, 4),
    },
  });
};

const TAX_NUMBER = "TAX-SECRET-123";

const createImporter = async (organisationId: number) => {
  return prisma.importer.create({
    data: { organisationId, name: "Test importer", country: "NL", taxNumber: TAX_NUMBER },
  });
};

const createPort = async (organisationId: number) => {
  return prisma.port.create({
    data: {
      organisationId,
      name: "Rotterdam",
      timezone: "Europe/Amsterdam",
      cutOffTime: "16:00",
    },
  });
};

type LineInput = { hsCode?: string | null; netWeightKg?: string | null; confirmed?: boolean };

type DeclarationInput = {
  organisationId: number;
  importerId: number;
  portId: number;
  currency?: string | null;
  totalValue?: string;
  grossWeightKg?: string;
  originCountry?: string;
  status?: DeclarationStatus;
  arrivalDate?: Date;
  deadlineAt?: Date;
  lodgedAt?: Date;
  lines?: LineInput[];
};

// A read and checked declaration, ready to submit
const createDeclaration = async ({ organisationId, lines = [{}], ...data }: DeclarationInput) => {
  return prisma.declaration.create({
    data: {
      organisationId,
      arrivalDate: new Date("2026-12-07T00:00:00.000Z"),
      deadlineAt: new Date("2026-12-04T15:00:00.000Z"),
      fileKey: `${organisationId}/invoices/test.pdf`,
      fileName: "test.pdf",
      readingStatus: "DONE",
      exporterName: "Test exporter",
      invoiceNumber: "T-1",
      invoiceDate: new Date("2026-10-05T00:00:00.000Z"),
      currency: "EUR",
      totalValue: "1000",
      grossWeightKg: "100",
      originCountry: "CN",
      ...data,
      lines: {
        create: lines.map((line, index) => ({
          position: index + 1,
          description: `Line ${index + 1}`,
          hsCode: "940360",
          quantity: "1",
          netWeightKg: "10",
          confirmed: true,
          ...line,
        })),
      },
    },
    select: { id: true, version: true },
  });
};

export {
  PASSWORD,
  TAX_NUMBER,
  startApi,
  createOrganisation,
  createUser,
  createImporter,
  createPort,
  createDeclaration,
};
