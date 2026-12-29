import { BaseType } from "../shared";
import { CompanyType } from "../company";
import { BranchType } from "../branch";
import { UploadType } from "../upload";
import { PaymentMethod } from "@/enums/payment";

type ExpenseType = BaseType & {
  amount: number;
  note: string | null;
  paymentMethod: PaymentMethod;
  date: string;
  attachmentUploadId: number | null;
  companyId: number;
  branchId: number;

  attachmentUpload?: UploadType | null;
  company?: CompanyType;
  branch?: BranchType;
};

export type { ExpenseType };
