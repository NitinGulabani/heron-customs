"use client";

import { SortableField } from "@/ui/dynamic";

import { SortableTableProps } from "./type";

const SortableTable = <T,>({ columns, render, footer, sortableProps }: SortableTableProps<T>) => {
  const { dragPosition = "start", deletePosition = "end", removable = true } = sortableProps;

  const headerColumns = [...columns];

  if (dragPosition === "start") {
    headerColumns.unshift(null);
  }

  if (removable && deletePosition === "start") {
    headerColumns.unshift(null);
  }

  if (dragPosition === "end") {
    headerColumns.push(null);
  }

  if (removable && deletePosition === "end") {
    headerColumns.push(null);
  }

  return (
    <SortableField
      {...sortableProps}
      table
      renderFirst={
        <tr>
          {headerColumns.map((column, index) => (
            <th key={index} className="whitespace-nowrap border-b border-border px-3 py-2 text-left text-sm font-semibold text-foreground">
              {column}
            </th>
          ))}
        </tr>
      }
      render={render}
      renderLast={footer}
    />
  );
};

export default SortableTable;
