type PermissionType = {
  id: number;
  name: string;
  key: string;
  description: string | null;
  meta: Record<string, any> | null;
  moduleId: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export type { PermissionType };
