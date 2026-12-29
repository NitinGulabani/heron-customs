type ModuleType = {
  prefix: string;
  endpoints: Record<string, any>;
  integrate?: string;
  authenticate?: boolean;
  service?: string;
  permission?: string;
};

type ModuleConfigType = {
  [key: string]: ModuleType;
};
export type { ModuleType, ModuleConfigType };
