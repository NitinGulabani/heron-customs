"use client";

import { isValidElement } from "react";
import { useTableContext } from "./context";
import { useTheme } from "../../theme";

function TableBody<T extends { id: string | number }>() {
  const { table } = useTheme();
  const { data, columns, selection, getRowClassName } = useTableContext<T>();
  const { selectedRows, toggleRow, enable } = selection;

  const sanitizeCell = (value: any): React.ReactNode => {
    if (value === null || value === undefined) return "-";

    if (typeof value === "string") {
      return value.trim() === "" ? "-" : value;
    }

    if (typeof value === "number") {
      return String(value);
    }

    if (isValidElement(value)) {
      return value;
    }

    return "-";
  };
  return (
    <>
      <tbody className={table.bodyClassName}>
        {data.map((row, rowIndex) => (
          <tr
            key={row.id}
            className={`transition ${table.rowClassName} ${getRowClassName?.(row) ?? ""}`}
          >
            {enable && (
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={selectedRows.has(row.id)}
                  onChange={() => toggleRow(row.id)}
                />
              </td>
            )}
            {columns.map((col, colIndex) => {
              const rawValue = col.key ? row[col.key] : undefined;

              const rendered = col.render
                ? col.render(rawValue, row, rowIndex)
                : rawValue;

              return (
                <td
                  key={colIndex}
                  className={`p-2 px-3 ${col?.className} ${table.cellClassName}`}
                >
                  {sanitizeCell(rendered)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </>
  );
}

export { TableBody };
