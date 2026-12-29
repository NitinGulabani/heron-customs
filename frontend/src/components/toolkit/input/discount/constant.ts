import { DiscountType } from "@/enums/payment";

import { DiscountTypeOption, DiscountValue } from "./type";

const defaultDiscount: DiscountValue = {
  type: DiscountType.PERCENTAGE,
  amount: null,
};

const typeOptions: DiscountTypeOption[] = [
  { label: "%", menuLabel: "Percentage", value: DiscountType.PERCENTAGE },
  { label: "₹", menuLabel: "Fixed", value: DiscountType.FIXED },
];

export { defaultDiscount, typeOptions };
