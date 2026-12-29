import { CostType, DiscountType, QuotationMode, Mode } from "@/enums/payment";

import { CompanyType } from "../company";
import { BranchType } from "../branch";
import { CustomerType } from "../customer";
import { AddressType } from "@/ui/type";
import { UploadType } from "../upload";

type QuotationItemType = {
  id?: number;
  itemId: number | null;
  name: string;
  description: string | null;
  quantity: number;
  itemCost: number | null;
  itemCostType: CostType | string | null;
  discountType: DiscountType | null;
  discountValue: number | null;

  taxCode: string | null;
  taxValue: number | null;

  hsnCode: string | null;
  sku: string | null;
  unitCode: string | null;

  thumbnailUpload: UploadType | null;
  unitId: number | null;
};

type QuotationType = {
  id: number;
  quotationNumber: string;
  companyName: string | null;
  quotationDate: string;
  mode: Mode;

  taxCode: string | null;
  taxValue: number | null;

  discountType: DiscountType | null;
  discountValue: number | null;

  totalAmount: number;

  isRoundOff: boolean;

  termsConditions: string | null;
  notes: string | null;

  whatsappLastStatus: string | null;
  whatsappLastSentAt: string | null;
  whatsappLastError: string | null;

  isActive: boolean;

  company: CompanyType;
  branch: BranchType;
  customer: CustomerType;

  attachmentUploadId: number | null;
  attachmentUpload?: UploadType | null;

  items: QuotationItemType[];

  comments: unknown[];

  billingAddress: AddressType | null;
  shippingAddress: AddressType | null;
  isShippingAddress: boolean;

  createdAt: string;
  updatedAt: string;
};

/**
 * Form
 */

type QuotationFormItemType = {
  itemId: number | null;

  name: string;
  description: string | null;

  hsnCode: string | null;
  sku: string | null;
  unitCode: string | null;

  unitId: number | null;

  quantity: number;
  itemCost: {
    type: CostType;
    cost: number | string | null;
  };

  discount: {
    type: DiscountType | null;
    amount: number | null;
  };

  taxCode: string | null;
  taxValue: number | null;

  thumbnailUpload: UploadType | null;
};

type QuotationListQuery = {
  search?: string;
  quotationNumber?: string;
  companyName?: string;
  mode?: QuotationMode;
  isActive?: boolean;
  createdAt?: string;
};

export type {
  QuotationType,
  QuotationItemType,
  QuotationFormItemType,
  QuotationListQuery,
};
