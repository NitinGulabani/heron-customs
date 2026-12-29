import { UploadValue } from "@/ui/type";
import { BranchType } from "../branch";

type CompanyTaxes = {
  id: number;
  name: string;
  taxRate: number;
  description: string | null;
  isActive: boolean;
};

type CompanyType = {
  id: number;
  name: string;
  brandName: string;
  businessLabel: string | null;
  businessNumber: string | null;
  description: string | null;
  isActive: boolean;
  isCurrent: boolean;
  userId: number;
  logoUpload?: UploadValue | null;
  signatureUpload?: UploadValue | null;
  taxes: CompanyTaxes[];
  branches?: BranchType[];
  createdAt: Date;
  updatedAt: Date;
};

export type { CompanyType, CompanyTaxes };
