"use client";

import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  rectSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { FieldValues, useFieldArray } from "react-hook-form";

import { SortableFieldProps } from "./type";
import { FieldItem } from "./field-item";
import { Button } from "../button";

const SortableField = <T extends FieldValues>({
  name,
  render,
  renderFirst,
  renderLast,
  control,
  fieldArray,
  classes,
  label = "",
  addable = true,
  removable = true,
  schema,
  onRemove,
  dragPosition = "start",
  deletePosition = "end",
  strategy = "vertical",
  table = false,
  emptyMessage = "No items added",
  header,
}: SortableFieldProps<T>) => {
  const internalFieldArray = useFieldArray({
    control,
    name: name as never,
  });

  const { fields, move, remove, append } = fieldArray ?? internalFieldArray;

  const sortingStrategy =
    strategy === "rect" ? rectSortingStrategy : verticalListSortingStrategy;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = fields.findIndex((field) => field.id === active.id);

    const newIndex = fields.findIndex((field) => field.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    move(oldIndex, newIndex);
  }
  const handleAdd = () => {
    append(schema as never);
  };

  const renderHeader = () => {
    if (header) {
      return header({
        label,
        addable,
        count: fields.length,
        onAdd: handleAdd,
      });
    }

    if (!addable) {
      return null;
    }

    return (
      <div className="sortable-field-header">
        <h1 className="sortable-field-label">{label}</h1>

        <Button
          type="button"
          icon="add"
          label="Add"
          title={`Add ${label}`}
          size="sm"
          onClick={handleAdd}
        />
      </div>
    );
  };

  const renderFields = () => {
    return fields.map((field, index) => (
      <FieldItem
        key={field.id}
        index={index}
        name={name}
        id={field.id}
        control={control}
        containerClasses={classes?.container}
        deleteClasses={classes?.remove}
        contentClasses={classes?.content}
        dragClasses={classes?.drag}
        dragPosition={dragPosition}
        deletePosition={deletePosition}
        removable={removable}
        table={table}
        onRemove={onRemove ? () => onRemove(field) : undefined}
        remove={remove}
      >
        {render({
          field,
          index,
          name,
          control,
          remove,
        })}
      </FieldItem>
    ));
  };

  const renderEmpty = () => {
    if (fields.length > 0) {
      return null;
    }

    if (table) {
      return (
        <tr>
          <td
            colSpan={renderFirst ? 100 : 1}
            className="px-3 py-6 text-center text-sm text-muted-foreground"
          >
            {emptyMessage}
          </td>
        </tr>
      );
    }

    return (
      <div className="flex min-h-20 items-center justify-center px-3 py-6 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  };

  return (
    <div
      className={
        table ? "sortable-field sortable-field-table" : "sortable-field"
      }
    >
      {renderHeader()}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fields.map((field) => field.id)}
          strategy={sortingStrategy}
        >
          {table ? (
            <table className="w-full border-collapse">
              {renderFirst && <thead>{renderFirst}</thead>}

              <tbody>
                {fields.length > 0 ? renderFields() : renderEmpty()}
              </tbody>

              {renderLast && <tfoot>{renderLast}</tfoot>}
            </table>
          ) : (
            <div className={`sortable-field-list ${classes?.parent ?? ""}`}>
              {renderFirst}

              {fields.length > 0 ? renderFields() : renderEmpty()}
            </div>
          )}
        </SortableContext>
      </DndContext>

      {!table && renderLast}
    </div>
  );
};

export default SortableField;
