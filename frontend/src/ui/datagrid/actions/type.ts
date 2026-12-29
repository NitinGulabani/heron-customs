import { IconKey } from "@/ui/icon";
import { DataGridType } from "../enums";
import { IconButtonProps } from "@/ui/button";

type ActionIconButtonProps = IconButtonProps;
type EntityAction<T> = {
  key: string;
  title: string;
  icon: IconKey;
  onClick: (row: T) => void;
  disabled?: boolean | ((row: T) => boolean);
  loading?: boolean | ((row: T) => boolean);
  className?: string;
  buttonProps?: ActionIconButtonProps;
  permission?: string;
};

type DataGridActionsProps<T> = {
  type?: DataGridType; // table | card | item
  row: T;
  actions: EntityAction<T>[];
};

export type { EntityAction, DataGridActionsProps };
