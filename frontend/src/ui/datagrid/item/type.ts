import { EntityAction } from "../actions";

type ItemActionProps<T> = {
	row: T;
	actions: EntityAction<T>[];

	icon?: string;
};

type ItemActionStore = {
	activeId: string | number | null;
	setActiveId: (id: string | number | null) => void;
};

type ItemActionsProps<T> = {
	row: T;
	actions?: any[];
	icon?: string;
};

export type { ItemActionStore, ItemActionProps, ItemActionsProps };
