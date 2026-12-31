import { z } from "zod";
import { isPublicHost } from "@/lib/webhook";
import webhookMessages from "@/messages/webhook";
import { paginationSchema } from "@/schemas/shared";

const WEBHOOK_EVENTS = [
  "declaration.status_changed",
  "declaration.lodged",
  "declaration.cleared",
] as const;

const { url: messages } = webhookMessages;

const urlSchema = z
  .string()
  .trim()
  .max(2048, messages.tooLong)
  .transform((value, context) => {
    const refuse = (message: string) => {
      context.addIssue({ code: "custom", message });
      return z.NEVER;
    };

    if (!URL.canParse(value)) return refuse(messages.wrong);
    const url = new URL(value);
    if (url.protocol !== "https:") return refuse(messages.https);
    if (url.username || url.password) return refuse(messages.credentials);
    if (!isPublicHost(url)) return refuse(messages.private);

    url.hash = ""; // never sent
    return url.href.length > 2048 ? refuse(messages.tooLong) : url.href;
  });

const eventsSchema = z.array(z.enum(WEBHOOK_EVENTS));

const createSchema = z
  .object({
    url: urlSchema,
    events: eventsSchema
      .min(1, webhookMessages.events)
      .transform((events) => WEBHOOK_EVENTS.filter((event) => events.includes(event))),
  })
  .strict();

const statusSchema = z.object({ isActive: z.boolean() }).strict();

const deliveriesSchema = paginationSchema;

export { createSchema, deliveriesSchema, eventsSchema, statusSchema, WEBHOOK_EVENTS };
