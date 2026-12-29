import { AssignType } from "../type";

type AssignFormType = {
  permissions: Record<string, boolean>;
};

type AssignPanelProps = {
  type: AssignType;
  selectedId: number | null;
};

type ModulePermissionProps = {
  module: any;
  control: any;
  setValue: any;
  onPermissionChange: (permissionId: string, checked: boolean) => void;
  requiredPermissionKeys: Set<string>;
  allPermissions: PermissionItem[];
  selectedPermissionKeys: Set<any>;
};

type PermissionItem = {
  id: number | string;
  key: string;
  dependencies?: string[];
  moduleName?: string;
};

export type {
  AssignFormType,
  AssignPanelProps,
  ModulePermissionProps,
  PermissionItem,
};
