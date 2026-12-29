import { BillingType, FeatureCategory } from "@/enums/plan";
import { PlanType } from "@/types/plan-subscription";

import { PlanPriceFeature, PlanPriceTotals } from "./type";

const DEFAULT_PLAN_DURATION = {
  [BillingType.MONTHLY]: 30,
  [BillingType.YEARLY]: 365,
} as const;

const toAmount = (value?: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};

const formatAmount = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const formatPlanPrice = (plan: PlanType) => {
  if (plan.billingType === BillingType.MONTHLY && plan.monthlyPrice != null) {
    return `${formatAmount(plan.monthlyPrice)}/month, ${formatAmount(plan?.yearlyPrice ?? 0)}/year`;
  }

  if (plan.billingType === BillingType.YEARLY && plan.yearlyPrice != null) {
    return `${formatAmount(plan.yearlyPrice)}/year`;
  }

  if (plan.billingType === BillingType.CUSTOM && plan.monthlyPrice != null) {
    return `${formatAmount(plan.monthlyPrice)}`;
  }

  return "-";
};

const formatPlanDuration = (plan: PlanType) => {
  const fallback =
    plan.billingType === BillingType.MONTHLY ||
    plan.billingType === BillingType.YEARLY
      ? DEFAULT_PLAN_DURATION[plan.billingType]
      : 0;
  const baseDays = Number(plan.duration) || fallback;
  const trialDays = plan.trialDays ?? 0;
  const totalDays = baseDays + trialDays;

  return {
    totalDays: `${totalDays} days`,
    baseDays,
    trialDays,
  };
};

const formatFeatures = (plan: PlanType) => {
  const features = plan.features ?? [];

  return {
    modules: features.filter((item) => item.type === FeatureCategory.MODULE)
      .length,
    addons: features.filter((item) => item.type === FeatureCategory.ADDON)
      .length,
  };
};

const calculatePlanPrices = (
  features: PlanPriceFeature[] = [],
): PlanPriceTotals => {
  return features.reduce(
    (totals, feature) => {
      const amount = toAmount(feature.price);
      const yearly = feature.isYearly ?? feature.isYearlyOnly ?? false;

      if (yearly) {
        totals.yearlyPrice += amount;
      } else {
        totals.monthlyPrice += amount;
      }

      return totals;
    },
    { monthlyPrice: 0, yearlyPrice: 0 },
  );
};

export {
  toAmount,
  formatAmount,
  formatPlanPrice,
  formatFeatures,
  calculatePlanPrices,
  formatPlanDuration,
};
