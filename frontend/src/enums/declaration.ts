enum DeclarationStatus {
  RECEIVED = "RECEIVED",
  IN_REVIEW = "IN_REVIEW",
  RETURNED = "RETURNED",
  REJECTED = "REJECTED",
  APPROVED = "APPROVED",
  LODGED = "LODGED",
  HELD = "HELD",
  CLEARED = "CLEARED",
}

enum ReadingStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  DONE = "DONE",
  FAILED = "FAILED",
}

export { DeclarationStatus, ReadingStatus };
