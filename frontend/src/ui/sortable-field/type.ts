import { FieldIconPosition } from "./field-item/type";
import { Control, FieldValues, UseFieldArrayReturn } from "react-hook-form";

type SortableFieldHeaderProps = {
  label: string;
  addable: boolean;
  count: number;
  onAdd: () => void;
};

type SortableFieldProps<T extends FieldValues = FieldValues> = {
  name: string;
  label?: string;
  render: (params: {
    field: { id: string } & any;
    index: number;
    name: string;
    control: any;
    remove: (index: number) => void;
  }) => React.ReactNode;
  control: any;
  classes?: {
    container?: string;
    drag?: string;
    remove?: string;
    content?: string;
    parent?: string;
  };
  fieldArray?: UseFieldArrayReturn<T, any, "id">;
  schema: object;
  addable?: boolean;
  removable?: boolean;
  renderFirst?: React.ReactNode;
  renderLast?: React.ReactNode;
  onRemove?: (field: { id: string }) => void;
  dragPosition?: FieldIconPosition;
  deletePosition?: FieldIconPosition;
  strategy?: "rect" | "vertical";
  table?: boolean;
  emptyMessage?: string;
  header?: (props: SortableFieldHeaderProps) => React.ReactNode;
};

export type { SortableFieldProps, SortableFieldHeaderProps };
