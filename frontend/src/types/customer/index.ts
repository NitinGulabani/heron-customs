import { AddressType } from "@/ui/type";

type CustomerType = {
  id: number;
  name: string;
  companyName: string | null;
  email: string | null;
  phoneCode: string;
  phone: string;
  businessLabel: string | null;
  businessNumber: string | null;
  notes: string | null;
  sortOrder: string | null;
  billingAddress?: AddressType | null;
  shippingAddress?: AddressType | null;
  invoiceCount?: number;
  quotationCount?: number;
  purchaseOrderCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
};

export type { CustomerType };
