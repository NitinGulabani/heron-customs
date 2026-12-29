import { PermissionType } from "./permission";

type ModuleType = {
  id: number;
  name: string;
  key: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  parentId: number | null;
  permissions: PermissionType[];
  createdAt: Date;
  updatedAt: Date;
};

export type { ModuleType };
