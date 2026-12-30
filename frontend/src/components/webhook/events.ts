import { WebhookEvent } from "@/enums/webhook";

const EVENT_LABELS: Record<WebhookEvent, string> = {
  [WebhookEvent.STATUS_CHANGED]: "The state changes",
  [WebhookEvent.LODGED]: "It is lodged",
  [WebhookEvent.CLEARED]: "It is cleared",
};

export { EVENT_LABELS };
