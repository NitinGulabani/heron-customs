import { UserRole } from "@/enums/user";

type ModuleFeatureMap = Record<string, string | null>;

type ModuleAccessParams = {
  moduleId: number | string;
  features?: ModuleFeatureMap;
  role?: UserRole;
};

export type { ModuleAccessParams, ModuleFeatureMap };
