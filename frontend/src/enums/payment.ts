enum QuotationMode {
  PRODUCT = "product",
}
enum InvoiceMode {
  PRODUCT = "product",
}

enum DiscountType {
  PERCENTAGE = "percentage",
  FIXED = "fixed",
}

enum CostType {
  WEIGHTED = "weighted",
  SELLING = "selling",
}

enum Mode {
  OVERALL = "overall",
  PER_ITEM = "per_item",
}

enum QuotationStatus {
  DRAFT = "draft",
  SENT = "sent",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  EXPIRED = "expired",
}
enum PaymentStatus {
  PENDING = "pending",
  PARTIAL = "partial",
  PAID = "paid",
}

enum PaymentMethod {
  CASH = "cash",
  BANK_TRANSFER = "bank_transfer",
  UPI = "upi",
  CHEQUE = "cheque",
  CARD = "card",
  DEMAND_DRAFT = "demand_draft",
}

const paymentMethodOptions = [
  { label: "Cash", value: PaymentMethod.CASH },
  { label: "Online Bank Transfer", value: PaymentMethod.BANK_TRANSFER },
  { label: "UPI", value: PaymentMethod.UPI },
];

const paymentMethodLabel = (value?: string | null) =>
  paymentMethodOptions.find((option) => option.value === value)?.label ||
  value ||
  "";

export {
  QuotationMode,
  DiscountType,
  CostType,
  Mode,
  QuotationStatus,
  PaymentStatus,
  InvoiceMode,
  PaymentMethod,
  paymentMethodOptions,
  paymentMethodLabel,
};
