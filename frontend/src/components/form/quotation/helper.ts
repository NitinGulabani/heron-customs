import { CostType, DiscountType, Mode } from "@/enums/payment";

import { QuotationFormProps, QuotationFormType } from "./type";
import { defaultQuotation } from "./default";
import { formatAddress, isSameAddress, parseUpload } from "@/lib/formatter";

const formatValues = (
  data?: QuotationFormProps["data"],
): QuotationFormType => ({
  quotationDate: new Date(
    data?.quotationDate ?? defaultQuotation.quotationDate,
  ),

  mode: (data?.mode as Mode) ?? defaultQuotation.mode,

  taxCode: data?.taxCode ?? defaultQuotation.taxCode,

  taxValue: data?.taxValue ?? defaultQuotation.taxValue,

  discount: {
    type: data?.discountType ?? defaultQuotation.discountType,
    amount:
      data?.discountValue !== null && data?.discountValue !== undefined
        ? Number(data.discountValue)
        : defaultQuotation.discountValue !== null &&
            defaultQuotation.discountValue !== undefined
          ? Number(defaultQuotation.discountValue)
          : null,
  },

  termsConditions: data?.termsConditions ?? defaultQuotation.termsConditions,

  notes: data?.notes ?? defaultQuotation.notes,

  customerId: data?.customer?.id ? Number(data.customer.id) : null,

  billingAddress:
    formatAddress(data?.billingAddress) ?? defaultQuotation.billingAddress,

  shippingAddress:
    formatAddress(data?.shippingAddress) ??
    formatAddress(data?.billingAddress) ??
    defaultQuotation.shippingAddress,

  isShippingAddress: data?.shippingAddress
    ? isSameAddress(data.billingAddress, data.shippingAddress)
    : true,

  attachmentUpload: parseUpload(data?.attachmentUpload),

  items: data?.items?.map((item) => ({
    itemId: item.itemId ? Number(item.itemId) : null,

    name: item.name ?? "",

    description: item.description ?? "",

    hsnCode: item.hsnCode ?? "",

    sku: item.sku ?? "",

    unitCode: item.unitCode ?? "",

    quantity: Number(item.quantity ?? 1),

    price: Number(item.price ?? 0),

    discount: {
      type: item.discountType ?? DiscountType.PERCENTAGE,
      amount:
        item.discountValue !== null && item.discountValue !== undefined
          ? Number(item.discountValue)
          : null,
    },
    itemCost: {
      type: item.itemCostType ?? CostType.SELLING,
      cost: item.itemCost ? Number(item.itemCost) : 0,
    },

    taxCode: item.taxCode ?? null,

    taxValue:
      item.taxValue !== null && item.taxValue !== undefined
        ? Number(item.taxValue)
        : null,

    thumbnailUpload: parseUpload(item.thumbnailUpload),

    unitId: item.unitId ? Number(item.unitId) : null,
  })) ?? [defaultQuotation.items[0]],
  totalAmount: Number(data?.totalAmount ?? 0),
  isActive: data?.isActive ?? defaultQuotation.isActive,
});

export { formatValues };
