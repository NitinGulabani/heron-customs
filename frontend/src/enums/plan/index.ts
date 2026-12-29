enum PlanCategory {
  REGULAR = "regular",
  SPECIAL = "special",
  EVENT = "event",
  FREE = "free",
}

enum BillingType {
  MONTHLY = "monthly",
  YEARLY = "yearly",
  CUSTOM = "custom",
}

enum FeatureCategory {
  MODULE = "module",
  ADDON = "addon",
}

enum SubscriptionStatus {
  PENDING = "pending",
  ACTIVE = "active",
  UPCOMING = "upcoming",
  EXPIRED = "expired",
  CANCELLED = "cancelled",
}

enum SubscriptionBillingType {
  MONTHLY = "monthly",
  YEARLY = "yearly",
  CUSTOM = "custom",
}

export {
  PlanCategory,
  BillingType,
  FeatureCategory,
  SubscriptionStatus,
  SubscriptionBillingType,
};

