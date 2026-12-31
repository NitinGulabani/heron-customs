import { DeliveryStatus, WebhookEvent } from "@/enums/webhook";

type DeliveryType = {
  event: WebhookEvent;
  status: DeliveryStatus;
  attempts: number;
  responseCode: number | null;
  lastError: string | null;
  createdAt: string;
};

/** One line of the delivery log. */
type DeliveryLogType = DeliveryType & { id: number };

type WebhookType = {
  id: number;
  url: string;
  events: WebhookEvent[];
  isActive: boolean;
  createdAt: string;
  lastDelivery: DeliveryType | null;
};

/** Only the answer to adding a webhook has its secret. */
type NewWebhookType = WebhookType & { secret: string };

export type { DeliveryLogType, DeliveryType, NewWebhookType, WebhookType };
