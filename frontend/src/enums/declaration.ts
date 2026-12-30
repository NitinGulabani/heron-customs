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

enum GoodsCategory {
  ELECTRONICS = "ELECTRONICS",
  APPAREL = "APPAREL",
  MACHINERY = "MACHINERY",
  FOODSTUFFS = "FOODSTUFFS",
  FURNITURE = "FURNITURE",
  OTHER = "OTHER",
}

enum Decision {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  RETURNED = "RETURNED",
  REJECTED = "REJECTED",
}

enum DeadlineMark {
  DUE_SOON = "DUE_SOON",
  LATE = "LATE",
}

export { DeclarationStatus, ReadingStatus, GoodsCategory, Decision, DeadlineMark };
