type PlanPriceFeature = {
  price?: unknown;
  isYearly?: boolean;
  isYearlyOnly?: boolean;
};

type PlanPriceTotals = {
  monthlyPrice: number;
  yearlyPrice: number;
};

export type { PlanPriceFeature, PlanPriceTotals };
