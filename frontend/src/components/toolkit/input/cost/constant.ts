import { Option } from "@/ui/input";

import { CostType } from "@/enums/payment";

import { CostValue } from "./type";

const defaultCost: CostValue = {
  type: CostType.SELLING,
  cost: null,
};

const costOptions: Option[] = [
  {
    label: "Weighted",
    value: CostType.WEIGHTED,
  },
  {
    label: "Selling",
    value: CostType.SELLING,
  },
];

export { defaultCost, costOptions };
