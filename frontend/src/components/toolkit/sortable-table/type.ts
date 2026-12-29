import { ReactNode } from "react";
import { SortableFieldProps } from "@/ui/sortable-field/type";

type SortableTableProps<T> = {
  columns: ReactNode[];

  render: SortableFieldProps["render"];

  footer?: ReactNode;

  sortableProps: Omit<SortableFieldProps, "renderFirst" | "renderLast" | "render" | "classes">;

  className?: string;
};

export type { SortableTableProps };
