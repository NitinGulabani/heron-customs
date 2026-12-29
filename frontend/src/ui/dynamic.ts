import { lazy } from "react";

const Upload = lazy(() => import("./upload"));
const DataGrid = lazy(() => import("./datagrid"));
const DataGridActions = lazy(() => import("./datagrid/actions"));
const SortableField = lazy(() => import("./sortable-field"));
const Chart = lazy(() => import("./charts"));
export { Upload, DataGrid, DataGridActions, SortableField, Chart };
