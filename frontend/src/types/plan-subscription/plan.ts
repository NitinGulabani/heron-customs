import { BillingType, FeatureCategory, PlanCategory } from "@/enums/plan";

type PlanFeature = {
  id?: number;
  name: string;
  moduleId: number | null;
  price: number;
  type: FeatureCategory;
  isYearly?: boolean;
  isYearlyOnly?: boolean;
};

type PlanType = {
  id: number;
  name: string;
  planType: PlanCategory;
  billingType: BillingType;
  features: PlanFeature[];
  isActive: boolean;
  description: string | null;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  annualDiscount: number | null;
  duration: number | null;
  trialDays: number | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

type PlanListQuery = {
  search?: string;
  planType?: PlanCategory;
  billingType?: BillingType;
  isActive?: boolean;
  price?: number;
  createdAt?: string;
};

export type { PlanType, PlanFeature, PlanListQuery };
