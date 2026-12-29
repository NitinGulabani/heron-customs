import { defaultCost } from "./constant";

import { CostValue } from "./type";

const toCostValue = (value: unknown): CostValue => {
  if (!value || typeof value !== "object") {
    return {
      ...defaultCost,
    };
  }

  const cost = value as Partial<CostValue>;

  return {
    type: cost.type ?? defaultCost.type,
    cost: cost.cost ?? null,
  };
};

export { toCostValue };
