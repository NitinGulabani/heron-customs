import { DiscountType, Mode } from "@/enums/payment";

type CalculateType =
  | "featureTotal"
  | "subtotal"
  | "itemDiscount"
  | "overallDiscount"
  | "discount"
  | "taxableAmount"
  | "tax"
  | "total"
  | "itemTotal"
  | "grandTotal"
  | "availableQty";

type CalculationDiscount = {
  type?: DiscountType | null;
  amount?: number | string | null;
};

type CalculationItem = {
  quantity?: number | string | null;
  cost?: number | string | null;
  discount?: CalculationDiscount | null;
  taxValue?: number | string | null;
};

type CalculateAvailableQtyParams = {
  currentStock?: number | string | null;
  holdStock?: number | string | null;
};

type CalculateDocumentTotalsParams = {
  items?: CalculationItem[];
  mode: Mode;
  discount?: CalculationDiscount | null;
  taxValue?: number | string | null;
};

type DocumentLineSource = {
  quantity?: number | string | null;
  cost?: number | string | null;
  itemCost?:
    | number
    | string
    | null
    | {
        cost?: number | string | null;
      };
  discount?: CalculationDiscount | null;
  discountType?: DiscountType | string | null;
  discountValue?: number | string | null;
  taxValue?: number | string | null;
};

type DocumentAmountSource = {
  items?: DocumentLineSource[] | null;
  mode?: Mode | string | null;
  discount?: CalculationDiscount | null;
  discountType?: DiscountType | string | null;
  discountValue?: number | string | null;
  taxValue?: number | string | null;
  totalAmount?: number | string | null;
};

type DocumentTotals = {
  subtotal: number;
  itemDiscount: number;
  overallDiscount: number;
  discount: number;
  taxableAmount: number;
  tax: number;
  grandTotal: number;
};

type FeatureTotals = {
  modules: number;
  addons: number;
  moduleTotal: number;
  addonTotal: number;
  totalFeatures: number;
  grandTotal: number;
};

export type {
  CalculateType,
  CalculationDiscount,
  CalculationItem,
  CalculateDocumentTotalsParams,
  DocumentAmountSource,
  DocumentLineSource,
  DocumentTotals,
  FeatureTotals,
  CalculateAvailableQtyParams,
};
