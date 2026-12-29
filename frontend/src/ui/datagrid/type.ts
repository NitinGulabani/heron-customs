import { JSX } from "react";
import { DataGridType } from "./enums";
import { TableProps } from "./table";
import {
	CardActionsProps,
	CardContentProps,
	CardFooterProps,
	CardHeaderProps,
} from "./card";
import { EntityAction } from "./actions";
import { ItemActionProps } from "./item";

type FilterOperator =
	| "eq"
	| "ne"
	| "contains"
	| "startsWith"
	| "endsWith"
	| "gt"
	| "gte"
	| "lt"
	| "lte"
	| "in"
	| "between";

type FilterConfig<T> = Array<{
	field: keyof T;
	operator: FilterOperator;
	value: unknown;
}>;

type SortDirection = "asc" | "desc";

type SortConfig<T> = {
	field: keyof T;
	direction: SortDirection;
};

type PaginationParams<T, TExtra = {}> = {
	page: number;
	pageSize: number;
	// sort?: SortConfig<T>;
	// filters?: FilterConfig<T>;
} & TExtra;

type DataGridBaseProps<T> = {
	data: T[];
	type?: DataGridType;
	pagination?: boolean;
	server?: boolean;
	error?: boolean;
	fallback?: JSX.Element;
	loading?: boolean;
	total?: number;
	pageSizeOptions?: number[];
	onPageChange?: (params: PaginationParams<T>) => void;
	onPageSizeChange?: (pageSize: number) => void;
};

type ItemGridProps<T extends { id: string | number }> = DataGridBaseProps<T> & {
	// type: DataGridType.ITEM;
	render?: (row: T, actions: EntityAction<T>[]) => React.ReactNode;
	showActions?: boolean;
	showGrid?: boolean;
	column?: number;
	actions?: ItemActionProps<T>;
};

type CardGridProps<T extends { id: string | number }> = DataGridBaseProps<T> & {
	render?: (row: T, actions: EntityAction<T>[]) => React.ReactNode;
	header?: CardHeaderProps<T>;
	content?: CardContentProps<T>;
	actions?: CardActionsProps<T>;
	footer?: CardFooterProps<T>;
	column?: number;
	showActions?: boolean;
};

type DataGridProps<T extends { id: string | number }> = DataGridBaseProps<T> &
	(TableProps<T> | CardGridProps<T> | ItemGridProps<T>);

export type {
	DataGridProps,
	DataGridBaseProps,
	PaginationParams,
	CardGridProps,
	ItemGridProps,
};
