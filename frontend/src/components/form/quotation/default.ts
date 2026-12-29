import { DEFAULT_ADDRESS } from "@/constants";
import { CostType, DiscountType, Mode } from "@/enums/payment";

const defaultQuotationItem = {
  itemId: null,
  name: "",
  description: "",
  hsnCode: "",
  sku: "",
  unitCode: "",
  quantity: 0,
  itemCost: {
    type: CostType.SELLING,
    cost: 0,
  },
  discount: {
    type: DiscountType.PERCENTAGE,
    amount: null,
  },
  taxCode: null,
  taxValue: null,
  thumbnailUpload: null,
  unitId: null,
};

const defaultQuotation = {
  quotationNumber: "",
  quotationDate: new Date(),
  expiryDate: null,

  mode: Mode.OVERALL,

  showTax: false,
  taxCode: null,
  taxValue: null,
  taxValueType: null,

  discountType: DiscountType.PERCENTAGE,
  discountValue: null,

  isRoundOff: false,

  termsConditions: "",
  notes: "",

  customerId: null,

  attachmentUpload: null,

  billingAddress: DEFAULT_ADDRESS,
  shippingAddress: DEFAULT_ADDRESS,

  items: [defaultQuotationItem],

  isActive: false,
};

export { defaultQuotation, defaultQuotationItem };
