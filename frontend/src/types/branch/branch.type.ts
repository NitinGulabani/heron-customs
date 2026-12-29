import { UploadValue, AddressType } from "@/ui/type";
import { CompanyType } from "../company";
import { CURRENCY, DATE_FORMAT } from "@/constants";

type BranchAccount = {
  id: number;
  bankName: string | null;
  accountNumber: string | null;
  ifscCode?: string | null;
  upiId: string | null;
  upiNumber: string | null;
  isActive: boolean;
  companyId: number;
  branchId: number | null;
  qrUpload?: UploadValue | null;
};

type BranchType = {
  id: number;
  name: string;
  code: string;
  email: string | null;
  phone: string | null;
  dateFormat: keyof typeof DATE_FORMAT;
  currency: keyof typeof CURRENCY;
  isMain: boolean;
  isCurrent: boolean;
  isActive: boolean;

  company: CompanyType;

  address: AddressType | null;

  signatureUpload?: UploadValue | null;

  account: BranchAccount | null;

  createdAt: Date;
  updatedAt: Date;
};

export type { BranchType, BranchAccount };
