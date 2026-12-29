import { CostType, DiscountType, InvoiceMode, Mode } from "@/enums/payment";

import { AddressType } from "@/ui/type";
import { CompanyType } from "../company";
import { BranchType } from "../branch";
import { CustomerType } from "../customer";
import { UploadType } from "../upload";

type InvoiceItemType = {
  id?: number;

  itemId: number | null;

  name: string;

  description: string | null;

  hsnCode: string | null;

  sku: string | null;

  unitCode: string | null;

  quantity: number;

  itemCost: number | null;

  itemCostType: CostType | string | null;

  discountType: DiscountType | null;

  discountValue: number | null;

  taxCode: string | null;

  taxValue: number | null;

  total: number;

  thumbnailUploadId: number | null;

  thumbnailUpload?: UploadType | null;

  unitId: number | null;
};

type InvoiceType = {
  id: number;

  purchaseOrderRequestId: number | null;

  invoiceNumber: string;

  referenceNumber: string | null;

  companyName: string | null;

  invoiceDate: string;

  dueDate: string | null;

  mode: Mode;

  showTax: boolean;

  taxCode: string | null;

  taxValue: number | null;

  discountType: DiscountType | null;

  discountValue: number | null;

  discountAmount: number | null;

  totalAmount: number;

  isRoundOff: boolean;

  supplyType: string | null;

  isReverseCharge: boolean;

  termsConditions: string | null;

  notes: string | null;

  whatsappLastStatus: string | null;

  whatsappLastSentAt: string | null;

  whatsappLastError: string | null;

  status: string;

  paymentStatus: string;

  isActive: boolean;

  company: CompanyType;

  branch: BranchType;

  customer: CustomerType;

  attachmentUploadId: number | null;

  attachmentUpload?: UploadType | null;

  items: InvoiceItemType[];

  comments: unknown[];

  payments?: {
    id: number;
    amount: number | string;
    deletedAt?: string | null;
  }[];

  billingAddress: AddressType | null;

  shippingAddress: AddressType | null;

  isShippingAddress?: boolean;

  createdAt: string;

  updatedAt: string;
};

type InvoiceListQuery = {
  search?: string;

  invoiceNumber?: string;

  referenceNumber?: string;

  companyName?: string;

  mode?: InvoiceMode;

  customerId?: number;

  purchaseOrderRequestId?: number;

  supplyType?: string;

  status?: string;

  paymentStatus?: string;

  isActive?: boolean;

  createdAt?: string;
};

export type { InvoiceType, InvoiceItemType, InvoiceListQuery };
