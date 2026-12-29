import { DiscountType, Mode } from "@/enums/payment";

import {
  CalculateAvailableQtyParams,
  CalculateDocumentTotalsParams,
  CalculateType,
  DocumentAmountSource,
  DocumentLineSource,
  DocumentTotals,
  FeatureTotals,
} from "./type";
type PlanFeature = {
  price?: number | string | null;
  type?: string | null;
};

// Plan & Subscription Total

const calculateFeatureTotals = (features: PlanFeature[] = []) => {
  const totals = features.reduce(
    (result, feature) => {
      const price = Number(feature.price) || 0;

      if (feature.type === "addon") {
        result.addonTotal += price;
        result.addons += 1;
      } else if (feature.type === "module") {
        result.moduleTotal += price;
        result.modules += 1;
      }

      return result;
    },
    {
      moduleTotal: 0,
      addonTotal: 0,
      modules: 0,
      addons: 0,
    },
  );

  return {
    ...totals,
    grandTotal: totals.moduleTotal + totals.addonTotal,
    totalFeatures: totals.modules + totals.addons,
  };
};
const toDocumentCalculation = (
  source: DocumentAmountSource = {},
): CalculateDocumentTotalsParams => {
  const items = source.items ?? [];

  return {
    mode: (source.mode || Mode.OVERALL) as Mode,
    taxValue: source.taxValue,
    discount: source.discount ?? {
      type: (source.discountType as DiscountType | null) ?? null,
      amount: source.discountValue,
    },
    items: items.map((item) => ({
      quantity: item.quantity,
      cost: resolveLineCost(item),
      taxValue: item.taxValue,
      discount: item.discount ?? {
        type: (item.discountType as DiscountType | null) ?? null,
        amount: item.discountValue,
      },
    })),
  };
};

const resolveLineCost = (item?: DocumentLineSource | null) => {
  if (!item) {
    return null;
  }

  if (item.cost !== undefined && item.cost !== null) {
    return item.cost;
  }

  if (item.itemCost && typeof item.itemCost === "object") {
    return item.itemCost.cost ?? null;
  }

  return item.itemCost ?? null;
};

const lineSubtotal = (
  quantity?: number | string | null,
  cost?: number | string | null,
) => {
  return (Number(quantity) || 0) * (Number(cost) || 0);
};

const resolveDiscountAmount = (
  subtotal: number,
  discount?: CalculateDocumentTotalsParams["discount"],
) => {
  const amount = Number(discount?.amount);

  if (!Number.isFinite(amount) || amount <= 0 || subtotal <= 0) {
    return 0;
  }

  const type = discount?.type || DiscountType.PERCENTAGE;

  if (type === DiscountType.FIXED) {
    return Math.min(subtotal, amount);
  }

  if (type === DiscountType.PERCENTAGE) {
    return Math.min(subtotal, (subtotal * amount) / 100);
  }

  return 0;
};

const calculateSubtotal = ({ items = [] }: CalculateDocumentTotalsParams) => {
  return items.reduce((total, item) => {
    return total + lineSubtotal(item.quantity, item.cost);
  }, 0);
};

const calculateItemDiscount = ({
  items = [],
  mode,
}: CalculateDocumentTotalsParams) => {
  if (mode !== Mode.PER_ITEM) return 0;

  return items.reduce((total, item) => {
    return (
      total +
      resolveDiscountAmount(
        lineSubtotal(item.quantity, item.cost),
        item.discount,
      )
    );
  }, 0);
};

const calculateOverallDiscount = ({
  items = [],
  mode,
  discount,
}: CalculateDocumentTotalsParams) => {
  if (mode !== Mode.OVERALL) return 0;

  const subtotal = calculateSubtotal({ items, mode, discount });

  return resolveDiscountAmount(subtotal, discount);
};

const calculateDiscount = (params: CalculateDocumentTotalsParams) => {
  const subtotal = calculateSubtotal(params);
  const itemDiscount = calculateItemDiscount(params);
  const overallDiscount = calculateOverallDiscount(params);

  return Math.min(subtotal, itemDiscount + overallDiscount);
};

const calculateTaxableAmount = (params: CalculateDocumentTotalsParams) => {
  const subtotal = calculateSubtotal(params);
  const discount = calculateDiscount(params);

  return Math.max(subtotal - discount, 0);
};

const calculateTax = ({
  items = [],
  mode,
  discount,
  taxValue,
}: CalculateDocumentTotalsParams) => {
  if (mode === Mode.PER_ITEM) {
    return items.reduce((total, item) => {
      const itemSubtotal = lineSubtotal(item.quantity, item.cost);
      const itemDiscountAmount = resolveDiscountAmount(
        itemSubtotal,
        item.discount,
      );
      const itemTaxableAmount = Math.max(itemSubtotal - itemDiscountAmount, 0);

      return total + itemTaxableAmount * ((Number(item.taxValue) || 0) / 100);
    }, 0);
  }

  const taxableAmount = calculateTaxableAmount({
    items,
    mode,
    discount,
    taxValue,
  });

  return taxableAmount * ((Number(taxValue) || 0) / 100);
};

const calculateGrandTotal = (params: CalculateDocumentTotalsParams) => {
  const taxableAmount = calculateTaxableAmount(params);
  const tax = calculateTax(params);

  return taxableAmount + tax;
};

const calculateTotal = (
  params: CalculateDocumentTotalsParams,
): DocumentTotals => {
  const subtotal = calculateSubtotal(params);
  const itemDiscount = calculateItemDiscount(params);
  const overallDiscount = calculateOverallDiscount(params);

  const discount = Math.min(subtotal, itemDiscount + overallDiscount);

  const taxableAmount = Math.max(subtotal - discount, 0);

  const tax = calculateTax(params);
  const grandTotal = taxableAmount + tax;

  return {
    subtotal,
    itemDiscount,
    overallDiscount,
    discount,
    taxableAmount,
    tax,
    grandTotal,
  };
};

const calculateItemTotal = ({
  items = [],
  mode,
}: CalculateDocumentTotalsParams) => {
  if (mode !== Mode.PER_ITEM) {
    return calculateSubtotal({ items, mode });
  }

  return items.reduce((total, item) => {
    const subtotal = lineSubtotal(item.quantity, item.cost);
    const discount = resolveDiscountAmount(subtotal, item.discount);
    const taxableAmount = Math.max(subtotal - discount, 0);
    const tax = taxableAmount * ((Number(item.taxValue) || 0) / 100);

    return total + taxableAmount + tax;
  }, 0);
};

const calculateAvailableQty = (params: CalculateAvailableQtyParams) => {
  return Math.max(
    (Number(params.currentStock) || 0) - (Number(params.holdStock) || 0),
    0,
  );
};

const calculations = {
  featureTotal: calculateFeatureTotals,
  subtotal: calculateSubtotal,
  itemDiscount: calculateItemDiscount,
  overallDiscount: calculateOverallDiscount,
  discount: calculateDiscount,
  taxableAmount: calculateTaxableAmount,
  tax: calculateTax,
  grandTotal: calculateGrandTotal,
  total: calculateTotal,
  itemTotal: calculateItemTotal,
  availableQty: calculateAvailableQty,
};

function calculate(
  type: "total",
  params: CalculateDocumentTotalsParams,
): DocumentTotals;

function calculate(type: "featureTotal", params: PlanFeature[]): FeatureTotals;

function calculate(
  type: "availableQty",
  params: CalculateAvailableQtyParams,
): number;

function calculate(
  type: Exclude<CalculateType, "total" | "featureTotal" | "availableQty">,
  params: CalculateDocumentTotalsParams,
): number;

function calculate(
  type: CalculateType,
  params:
    | CalculateDocumentTotalsParams
    | CalculateAvailableQtyParams
    | PlanFeature[],
) {
  return calculations[type](params as never);
}

export { calculate, toDocumentCalculation };
