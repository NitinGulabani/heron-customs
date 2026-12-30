import { z } from "zod";
import { createSchema, statusSchema, WEBHOOK_EVENTS } from "./webhook.schema";

type CreateWebhookDto = z.infer<typeof createSchema>;
type WebhookStatusDto = z.infer<typeof statusSchema>;
type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

export type { CreateWebhookDto, WebhookEvent, WebhookStatusDto };
