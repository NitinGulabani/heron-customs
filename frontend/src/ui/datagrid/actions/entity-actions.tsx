"use client";
import { DataGridType } from "../enums";
import { DataGridActionsProps } from "./type";
import TableRowActions from "./table-row-actions";
import CardActions from "../card/card-actions";

function DataGridActions<T extends { id: number }>({ type = DataGridType.TABLE, row, actions }: DataGridActionsProps<T>) {
  const resolvedActions = actions.map((action) => ({
    ...action,
    loading: typeof action.loading === "function" ? action.loading(row) : action.loading,
    disabled: typeof action.disabled === "function" ? action.disabled(row) : action.disabled,
  }));

  const renderMap: Partial<Record<DataGridType, React.ComponentType<{ row: T; actions: typeof resolvedActions }>>> = {
    [DataGridType.TABLE]: TableRowActions,
    [DataGridType.CARD]: CardActions,
  };

  const Renderer = renderMap[type];

  if (!Renderer) return null;

  return <Renderer row={row} actions={resolvedActions} />;
}

export default DataGridActions;
