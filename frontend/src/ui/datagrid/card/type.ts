import { ReactNode } from "react";
import { EntityAction } from "../actions";
type CardHeaderProps<T> = {
	title?: string;

	// custom render override
	template?: (row: T) => ReactNode;

	// required for actions/template
	row: T;

	// actions
	actions?: EntityAction<T>[];
	hasActions?: boolean;
};

type CardFooterProps<T> = {
	row: T;

	actions?: EntityAction<T>[];

	// override render
	template?: (row: T) => ReactNode;
};

type CardActionsProps<T> = {
	row: T;
	actions: EntityAction<T>[];

	icon?: string;
};

type CardActionsStore = {
	activeId: string | number | null;
	setActiveId: (id: string | number | null) => void;
};

type CardContentProps<T> = {
	data?: Partial<T>;

	// override render
	template?: (data: Partial<T>) => ReactNode;

	// optional label formatter (important for real UI)
	labelFormatter?: (key: keyof T) => string;
};

export type {
	CardFooterProps,
	CardHeaderProps,
	CardActionsProps,
	CardContentProps,
	CardActionsStore,
};
