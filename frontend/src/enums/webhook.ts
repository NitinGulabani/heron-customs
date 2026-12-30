enum WebhookEvent {
  STATUS_CHANGED = "declaration.status_changed",
  LODGED = "declaration.lodged",
  CLEARED = "declaration.cleared",
}

enum DeliveryStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  DONE = "DONE",
  FAILED = "FAILED",
}

export { DeliveryStatus, WebhookEvent };
