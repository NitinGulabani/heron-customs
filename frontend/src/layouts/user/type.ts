import { IconKey } from "@/ui/icon";

type BaseItem = {
  label: string;
  icon: IconKey;
  href?: string;
  permission?: string;
  role?: string[];
};

type MenuItem = BaseItem & {
  children?: BaseItem[];
};

export type { MenuItem };
