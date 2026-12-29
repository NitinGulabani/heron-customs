import { DraggableAttributes } from "@dnd-kit/core";
import { Control, FieldValues } from "react-hook-form";

type FieldIconPosition = "start" | "end" | "absolute" | "none";

type FieldItemProps<T extends FieldValues = FieldValues> = {
  name: string;

  id: string;
  index: number;

  control: Control<T>;

  remove?: (index: number) => void;
  onRemove?: () => void;
  loading?: boolean;
  removable?: boolean;
  children: React.ReactNode;

  dragPosition?: FieldIconPosition;
  deletePosition?: FieldIconPosition;

  containerClasses?: string;
  contentClasses?: string;
  dragClasses?: string;
  deleteClasses?: string;
  table?: boolean;
};

type FieldItemContextValue = {
  attributes: DraggableAttributes;
  listeners: Record<string, Function> | undefined;
};

type DragProps = {
  className?: string;
};

export type { FieldIconPosition, FieldItemProps, FieldItemContextValue, DragProps };
