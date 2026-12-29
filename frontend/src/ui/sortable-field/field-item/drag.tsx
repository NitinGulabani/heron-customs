"use client";

import { Icon } from "@/ui/icon";

import { useFieldItemContext } from "./context";
import { DragProps } from "./type";
import { IconButton } from "@/ui/button";

const Drag = ({ className = "" }: DragProps) => {
  const { attributes, listeners } = useFieldItemContext();

  return (
    <div {...attributes} {...listeners} className={`field-item-drag ${className}`}>
      <IconButton icon="drag" className="dark:text-background" />
    </div>
  );
};

export { Drag };
