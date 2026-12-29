import {
  SubscriptionBillingType,
  SubscriptionStatus,
} from "@/enums/plan";
import { PlanType } from "./plan";

type SubscriptionFeature = {
  id?: number;
  name: string;
  planFeatureId: number;
  amount: number;
  isYearly?: boolean;
  isYearlyOnly?: boolean;
  billingType?: string | null;
  startsAt?: string | Date | null;
  expiresAt?: string | Date | null;
  status: SubscriptionStatus | string;
  type?: string | null;
  moduleId?: number | null;
  moduleKey?: string | null;
  transactionId?: number | null;
  transaction?: {
    id?: number;
    gatewayPaymentId?: string | null;
    paidAt?: string | Date | null;
  } | null;
  subscription?: {
    id?: number;
    planId?: number;
    plan?: PlanType | null;
  } | null;
  planFeature?: {
    id?: number;
    name?: string;
    type?: string;
    moduleId?: number | null;
  } | null;
};

/** One feature subscription period row (My Subscription listing). */
type FeatureSubscriptionPeriod = SubscriptionFeature & {
  id: number;
};

type SubscriptionUser = {
  id: number;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
};

type SubscriptionType = {
  id: number;
  userId: number;
  planId: number;
  billingType: SubscriptionBillingType | string;
  amount: number;
  subscribedAt: string | Date;
  renewedAt?: string | Date | null;
  cancelledAt?: string | Date | null;
  status: SubscriptionStatus | string;
  paymentLink?: string | null;
  termsAcceptedAt?: string | Date | null;
  termsVersion?: string | null;
  features?: SubscriptionFeature[];
  plan?: PlanType | null;
  user?: SubscriptionUser | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

type SubscriptionListQuery = {
  search?: string;
  userId?: number;
  planId?: number;
  billingType?: SubscriptionBillingType;
  status?: SubscriptionStatus;
  amount?: number;
  createdAt?: string;
  subscribedAt?: string;
};

export type {
  SubscriptionFeature,
  FeatureSubscriptionPeriod,
  SubscriptionUser,
  SubscriptionType,
  SubscriptionListQuery,
};
