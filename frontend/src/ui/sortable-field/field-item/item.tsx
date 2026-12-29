"use client";

import { FieldValues } from "react-hook-form";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Icon, IconButton } from "@/ui";

import { FieldItemProps } from "./type";
import { FieldItemContext } from "./context";

const FieldItem = <T extends FieldValues>({
  id,
  index,
  removable = true,
  remove,
  children,
  containerClasses = "",
  contentClasses = "",
  dragClasses = "",
  deleteClasses = "",
  dragPosition = "start",
  deletePosition = "end",
  loading = false,
  onRemove,
  table = false,
}: FieldItemProps<T>) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const drag = (
    <div {...attributes} {...listeners} className={`field-item-drag field-item-drag-${dragPosition} ${dragClasses}`}>
      <Icon icon="drag" />
    </div>
  );

  const removeButton =
    removable && remove ? (
      <IconButton
        type="button"
        onClick={() => (onRemove ? onRemove() : remove(index))}
        icon="trash"
        className={`field-item-delete field-item-delete-${deletePosition} ${deleteClasses}`}
        loading={loading}
        size="xs"
      />
    ) : null;

  return (
    <FieldItemContext.Provider
      value={{
        attributes,
        listeners,
      }}
    >
      {table ? (
        <tr ref={setNodeRef} style={style} className={` ${!table ? "field-item" : "table-row"} ${containerClasses}`}>
          {dragPosition === "start" && <td className="field-item-drag-cell">{drag}</td>}

          {deletePosition === "start" && removable && <td className="field-item-delete-cell">{removeButton}</td>}

          {children}

          {dragPosition === "end" && <td className="field-item-drag-cell">{drag}</td>}

          {deletePosition === "end" && removable && <td className="field-item-delete-cell">{removeButton}</td>}

          {dragPosition === "absolute" && <td className="field-item-drag-cell">{drag}</td>}

          {deletePosition === "absolute" && removable && <td className="field-item-delete-cell">{removeButton}</td>}
        </tr>
      ) : (
        <div ref={setNodeRef} style={style} className={`field-item ${containerClasses}`}>
          {dragPosition === "start" && drag}

          {deletePosition === "start" && removeButton}

          <div className={`field-item-content ${contentClasses}`}>{children}</div>

          {dragPosition === "end" && drag}

          {deletePosition === "end" && removeButton}

          {dragPosition === "absolute" && drag}

          {deletePosition === "absolute" && removeButton}
        </div>
      )}
    </FieldItemContext.Provider>
  );
};

export { FieldItem };
