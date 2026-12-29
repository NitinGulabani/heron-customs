import { BaseType } from "../shared";
import { BranchType } from "../branch";
import { CompanyType } from "../company";
import { UnitType } from "../unit";
import { UploadType } from "../upload";

type ItemType = BaseType & {
  name: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  hsnCode: string | null;

  images: UploadType[];
  thumbnailId: number | null;
  thumbnail?: UploadType | null;

  price: number;
  weightedPrice?: number | null;
  currentStock: number;
  holdStock: number;
  minimumStock: number | null;

  unitId: number | null;
  companyId: number;
  branchId: number;

  isActive: boolean;

  inventoryStartDate: Date | null;

  unit?: UnitType | null;
  company?: CompanyType | null;
  branch?: BranchType | null;
};

export type { ItemType };
