import {
  DeclarationStatus,
  GoodsCategory,
  JobStatus,
} from "@/generated/prisma/enums";
import { WEBHOOK_EVENTS } from "@/schemas/webhook";
import { LIMIT, WINDOW_SECONDS } from "@/services/api-key/rate-limit";

// Written by hand, next to the endpoints. A test checks that both have the same
// paths, and that every answer has exactly the fields described here.

type Schema = Record<string, unknown>;

const ref = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` });
const nullable = (schema: Schema): Schema => ({ ...schema, type: [schema.type, "null"] });

const text = (example: string, description?: string): Schema => ({
  type: "string",
  examples: [example],
  ...(description ? { description } : {}),
});
const id: Schema = { type: "integer", minimum: 1 };
const day = (example: string): Schema => ({ type: "string", format: "date", examples: [example] });
const time: Schema = {
  type: "string",
  format: "date-time",
  description: "In UTC",
  examples: ["2026-12-04T15:00:00.000Z"],
};

// Every field is always present, so all of them are required
const object = (properties: Record<string, Schema>): Schema => ({
  type: "object",
  properties,
  required: Object.keys(properties),
});

const declarationFields: Record<string, Schema> = {
  id,
  externalReference: nullable(text("ORDER-1187", "The partner's own reference")),
  status: ref("DeclarationStatus"),
  importer: object({ id, name: text("Maas Interieur") }),
  port: object({ id, name: text("Rotterdam") }),
  arrivalDate: day("2026-12-07"),
  deadlineAt: { ...time, description: "Lodge before this moment, in UTC" },
  deadlineMark: {
    type: ["string", "null"],
    enum: ["DUE_SOON", "LATE", null],
    description: "DUE_SOON within 24 hours of the deadline. LATE after it, or when lodged after it.",
  },
  fileName: text("invoice.pdf"),
  readingStatus: {
    type: "string",
    enum: Object.values(JobStatus),
    description: "The invoice values are filled in when this is DONE",
  },
  exporterName: nullable(text("Shenzhen Brightpath Electronics Co., Ltd")),
  invoiceNumber: nullable(text("SB-2026-1187")),
  invoiceDate: nullable(day("2026-10-05")),
  currency: nullable(text("USD", "ISO 4217 code")),
  totalValue: nullable(text("40000.00", "A decimal as text, so that it stays exact")),
  grossWeightKg: nullable(text("3350.000", "Kilograms, a decimal as text")),
  originCountry: nullable(text("CN", "ISO 3166-1 alpha-2 code")),
  category: { type: ["string", "null"], enum: [...Object.values(GoodsCategory), null] },
  rejectReason: nullable(text("The value does not match the contract")),
  lodgementNumber: nullable(text("LRN-1001")),
  lodgedAt: nullable(time),
  holdReason: nullable(text("Selected for a physical inspection", "The last hold")),
  heldAt: nullable(time),
  clearanceReference: nullable(text("CLR-1001")),
  clearedAt: nullable(time),
  createdAt: time,
  updatedAt: time,
};

const schemas: Record<string, Schema> = {
  DeclarationStatus: { type: "string", enum: Object.values(DeclarationStatus) },
  Declaration: object(declarationFields),
  DeclarationDetail: object({
    ...declarationFields,
    lines: { type: "array", items: ref("GoodsLine") },
  }),
  GoodsLine: object({
    position: { type: "integer" },
    description: text("LED monitors 27in"),
    hsCode: nullable(text("8528.52.00", "Tariff code, with dots")),
    quantity: nullable(text("400", "A decimal as text")),
    netWeightKg: nullable(text("2480.000", "Kilograms, a decimal as text")),
    confirmed: { type: "boolean", description: "A person has checked this line" },
  }),
  WebhookEvent: object({
    id: { type: "string", format: "uuid", description: "The same when an event is sent again" },
    event: { type: "string", enum: [...WEBHOOK_EVENTS] },
    createdAt: { ...time, description: "When the declaration changed, in UTC" },
    data: object({
      previousStatus: ref("DeclarationStatus"),
      declaration: ref("Declaration"),
    }),
  }),
  Importer: object({ id, name: text("Maas Interieur"), country: text("NL") }),
  Port: object({
    id,
    name: text("Rotterdam"),
    timezone: text("Europe/Amsterdam"),
    cutOffTime: text("16:00", "Daily cut-off, in the port's own timezone"),
  }),
  Error: {
    type: "object",
    properties: {
      status: { type: "integer", examples: [422] },
      message: text("Validation failed"),
      errors: {
        type: "object",
        additionalProperties: { type: "string" },
        description: "The message for each wrong field",
      },
    },
    required: ["status", "message"],
  },
};

const json = (schema: Schema) => ({ "application/json": { schema } });

const rateHeaders = {
  "RateLimit-Limit": { $ref: "#/components/headers/RateLimitLimit" },
  "RateLimit-Remaining": { $ref: "#/components/headers/RateLimitRemaining" },
  "RateLimit-Reset": { $ref: "#/components/headers/RateLimitReset" },
};

const answer = (description: string, schema: Schema) => ({
  description,
  headers: rateHeaders,
  content: json(schema),
});

const page = (item: string) =>
  object({
    data: { type: "array", items: ref(item) },
    nextCursor: {
      type: ["string", "null"],
      description: "Send it as cursor to get the next page. It is null on the last page.",
    },
  });

const problems = (...statuses: ("NotFound" | "Conflict" | "ReadOnly" | "TooLarge" | "Invalid")[]) => {
  const codes = { ReadOnly: 403, NotFound: 404, Conflict: 409, TooLarge: 413, Invalid: 422 };
  return Object.fromEntries([
    [401, { $ref: "#/components/responses/Unauthorized" }],
    ...statuses.map((name) => [codes[name], { $ref: `#/components/responses/${name}` }]),
    [429, { $ref: "#/components/responses/TooManyRequests" }],
  ]);
};

const problem = (description: string) => ({ description, content: json(ref("Error")) });

const idParameter = { name: "id", in: "path", required: true, schema: id };
const pageParameters = [
  {
    name: "cursor",
    in: "query",
    description: "The nextCursor of the page before. Leave it out for the first page.",
    schema: { type: "string" },
  },
  {
    name: "limit",
    in: "query",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 50 },
  },
];

const reasonBody = (name: string, maxLength: number, example: string) => ({
  required: true,
  content: json({
    type: "object",
    additionalProperties: false,
    properties: { [name]: { type: "string", minLength: 1, maxLength, examples: [example] } },
    required: [name],
  }),
});

const webhook = (operationId: string, summary: string) => ({
  post: {
    operationId,
    summary,
    description: [
      "An Admin adds your URL in the app, under Webhooks, and gives you the secret.",
      "**Check the signature:** `Heron-Signature` is `t=<seconds>,v1=<signature>`. The signature is the HMAC-SHA256, in hexadecimal, of `<seconds>.<body>`, with the secret as the key and the body exactly as it was received. Refuse a message with an old time.",
      "**Answer** with any 2xx status within 10 seconds. Anything else, also a redirect, is tried again up to 7 times over about 22 hours. The same event can come twice, and events can come in another order, so compare `id` and `updatedAt`.",
    ].join("\n\n"),
    security: [],
    parameters: [
      { name: "Heron-Signature", in: "header", required: true, schema: { type: "string" } },
      { name: "Heron-Event", in: "header", required: true, schema: { type: "string" } },
    ],
    requestBody: { required: true, content: json(ref("WebhookEvent")) },
    responses: { "2XX": { description: "Received" } },
  },
});

const openApi = {
  openapi: "3.1.0",
  info: {
    title: "Heron Customs API",
    version: "1.0.0",
    description: [
      "For partner systems, such as the software of freight forwarders.",
      "An Admin creates an API key in the app, under API Keys. Send it as `Authorization: Bearer <key>`. A key only sees its own organisation, and a read-only key cannot create or change anything.",
      `**Rate limit:** ${LIMIT} requests every ${WINDOW_SECONDS} seconds for each key. Past it the answer is 429, and \`Retry-After\` says how many seconds to wait.`,
      "**Pages:** lists are ordered by id. Follow `nextCursor` until it is null, and keep the other parameters the same.",
      "**Keeping in sync:** remember the time when you start reading. Read all pages, and next time send that time, less one minute, as `changedSince`. The same declaration can then come again, so save it by its id.",
    ].join("\n\n"),
  },
  servers: [{ url: "/api/v1" }],
  security: [{ apiKey: [] }],
  paths: {
    "/declarations": {
      get: {
        operationId: "listDeclarations",
        summary: "List declarations",
        parameters: [
          { name: "status", in: "query", schema: ref("DeclarationStatus") },
          {
            name: "changedSince",
            in: "query",
            description:
              "Only declarations changed at or after this time. It needs a timezone. Write + as %2B.",
            schema: { type: "string", format: "date-time", examples: ["2026-12-30T10:00:00Z"] },
          },
          ...pageParameters,
        ],
        responses: {
          200: answer("One page of declarations", page("Declaration")),
          ...problems("Invalid"),
        },
      },
      post: {
        operationId: "createDeclaration",
        summary: "Create a declaration from a commercial invoice",
        description:
          "The invoice is read after the answer is sent. Get the declaration again to see the values. Sending the same invoice twice creates two declarations.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                additionalProperties: false,
                properties: {
                  file: {
                    type: "string",
                    contentMediaType: "application/pdf",
                    description: "The commercial invoice, a PDF of up to 10 MB",
                  },
                  importerId: id,
                  portId: id,
                  arrivalDate: day("2026-12-07"),
                  externalReference: {
                    type: "string",
                    maxLength: 100,
                    description: "Your own reference. It does not have to be unique.",
                  },
                },
                required: ["file", "importerId", "portId", "arrivalDate"],
              },
            },
          },
        },
        responses: {
          201: answer("The new declaration", object({ data: ref("DeclarationDetail") })),
          400: { $ref: "#/components/responses/BadRequest" },
          ...problems("ReadOnly", "NotFound", "TooLarge", "Invalid"),
        },
      },
    },
    "/declarations/{id}": {
      get: {
        operationId: "getDeclaration",
        summary: "Get one declaration with its goods lines",
        parameters: [idParameter],
        responses: {
          200: answer("The declaration", object({ data: ref("DeclarationDetail") })),
          ...problems("NotFound", "Invalid"),
        },
      },
    },
    "/declarations/{id}/hold": {
      post: {
        operationId: "holdDeclaration",
        summary: "Record a customs hold",
        description:
          "Only for a LODGED or HELD declaration. A second hold replaces the reason of the first.",
        parameters: [idParameter],
        requestBody: reasonBody("reason", 2000, "Selected for a physical inspection"),
        responses: {
          200: answer("The declaration, now HELD", object({ data: ref("DeclarationDetail") })),
          400: { $ref: "#/components/responses/BadRequest" },
          ...problems("ReadOnly", "NotFound", "Conflict", "Invalid"),
        },
      },
    },
    "/declarations/{id}/clearance": {
      post: {
        operationId: "clearDeclaration",
        summary: "Record that customs released the goods",
        description: "Only for a LODGED or HELD declaration. It also lifts a hold. This is final.",
        parameters: [idParameter],
        requestBody: reasonBody("reference", 100, "CLR-1001"),
        responses: {
          200: answer("The declaration, now CLEARED", object({ data: ref("DeclarationDetail") })),
          400: { $ref: "#/components/responses/BadRequest" },
          ...problems("ReadOnly", "NotFound", "Conflict", "Invalid"),
        },
      },
    },
    "/importers": {
      get: {
        operationId: "listImporters",
        summary: "List importers, to find their ids",
        parameters: pageParameters,
        responses: {
          200: answer("One page of importers", page("Importer")),
          ...problems("Invalid"),
        },
      },
    },
    "/ports": {
      get: {
        operationId: "listPorts",
        summary: "List the ports that a new declaration can use",
        parameters: pageParameters,
        responses: {
          200: answer("One page of ports", page("Port")),
          ...problems("Invalid"),
        },
      },
    },
  },
  webhooks: {
    "declaration.status_changed": webhook("onStatusChanged", "A declaration got another state"),
    "declaration.lodged": webhook("onLodged", "A declaration was lodged with customs"),
    "declaration.cleared": webhook("onCleared", "Customs released the goods"),
  },
  components: {
    securitySchemes: { apiKey: { type: "http", scheme: "bearer" } },
    headers: {
      RateLimitLimit: {
        description: `Requests allowed every ${WINDOW_SECONDS} seconds`,
        schema: { type: "integer" },
      },
      RateLimitRemaining: {
        description: "Requests left before the limit",
        schema: { type: "integer" },
      },
      RateLimitReset: {
        description: "Seconds until the count starts again",
        schema: { type: "integer" },
      },
    },
    responses: {
      BadRequest: problem("The request could not be read"),
      Unauthorized: problem("The key is missing, wrong or revoked"),
      ReadOnly: problem("The key is read-only"),
      NotFound: problem("It does not exist in this organisation"),
      Conflict: problem("The declaration is not LODGED or HELD"),
      TooLarge: problem("The file is larger than 10 MB"),
      Invalid: problem("A value is missing or wrong"),
      TooManyRequests: {
        ...problem("Too many requests with this key"),
        headers: {
          ...rateHeaders,
          "Retry-After": {
            description: "Seconds to wait",
            schema: { type: "integer" },
          },
        },
      },
    },
    schemas,
  },
};

export { openApi };
