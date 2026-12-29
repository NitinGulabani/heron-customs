import { lazy, Suspense } from "react";
import { DataGridProps } from "./type";
import { DataGridType } from "./enums";

const TableLayout = lazy(() => import("./table")) as typeof import("./table").default;
const CardLayout = lazy(() => import("./card")) as typeof import("./card").default;
const ItemLayout = lazy(() => import("./item")) as typeof import("./item").default;

function DataGrid<T extends { id: string | number }>(props: DataGridProps<T>) {
  const layout = (() => {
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
  })();

  return <Suspense fallback={null}>{layout}</Suspense>;
}

export default DataGrid;
