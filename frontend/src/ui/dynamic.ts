import dynamic from "next/dynamic";

const Upload = dynamic(() => import("./upload"));
const DataGrid = dynamic(() => import("./datagrid"));
const DataGridActions = dynamic(() => import("./datagrid/actions"));
const SortableField = dynamic(() => import("./sortable-field"));
const Chart = dynamic(() => import("./charts"));
export { Upload, DataGrid, DataGridActions, SortableField, Chart };
