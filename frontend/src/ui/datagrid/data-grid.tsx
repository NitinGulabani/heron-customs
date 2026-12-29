"use client";
import { DataGridProps } from "./type";
import { DataGridType } from "./enums";
import dynamic from "next/dynamic";
const TableLayout = dynamic(() => import("./table"), {
  ssr: false,
}) as typeof import("./table").default;

const CardLayout = dynamic(() => import("./card"), {
  ssr: false,
}) as typeof import("./card").default;

const ItemLayout = dynamic(() => import("./item"), {
  ssr: false,
}) as typeof import("./item").default;

function DataGrid<T extends { id: string | number }>(props: DataGridProps<T>) {
  switch (props.type) {
    case DataGridType.TABLE:
      return <TableLayout {...props} />;
    case DataGridType.CARD:
      return <CardLayout {...props} />;
    case DataGridType.ITEM:
      return <ItemLayout {...props} />;
    default:
      return <TableLayout {...props} />;
  }
}

export default DataGrid;
