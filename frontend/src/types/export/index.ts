import { DeclarationStatus } from "@/enums/declaration";
import { ExportStatus } from "@/enums/export";

type ExportFiltersType = {
  status?: DeclarationStatus;
  brokerId?: number;
  importerId?: number;
  portId?: number;
  arrivalFrom?: string;
  arrivalTo?: string;
};

type ExportType = {
  id: number;
  filters: ExportFiltersType;
  status: ExportStatus;
  /** Grows while the file is built. */
  rowCount: number;
  createdAt: string;
  completedAt: string | null;
};

export type { ExportFiltersType, ExportType };
