import { DataGridType } from "./enums";
import { DataGridProps } from "./type";

export function resolveGridProps<T extends { id: string | number }>(
	props: DataGridProps<T>,
) {
	const {
		type: incomingType,
		data,

		pagination = true,
		server = false,
		error,
		fallback,
		total,
		pageSizeOptions = [10, 20, 50],

		onPageChange,
		onPageSizeChange,

		...rest
	} = props;

	let type = incomingType;

	// 🔹 infer type
	if (!type) {
		if ("columns" in props) type = DataGridType.TABLE;
		else if ("render" in props) type = DataGridType.CARD;
		else type = DataGridType.TABLE;
	}

	const base = {
		data,
		error,
		fallback,
	};

	const paginationProps = {
		pagination,
		server,
		total,
		pageSizeOptions,
		onPageChange,
		onPageSizeChange,
	};

	// 🔥 TYPE-SAFE NARROWING

	if (type === DataGridType.TABLE && "columns" in props) {
		return {
			type,
			props: {
				...base,
				...paginationProps,
				columns: props.columns,
				...rest,
			},
		};
	}

	if (
		(type === DataGridType.CARD || type === DataGridType.ITEM) &&
		"render" in props
	) {
		return {
			type,
			props: {
				...base,
				...(type !== DataGridType.ITEM ? paginationProps : {}),
				render: props.render,
				...rest,
			},
		};
	}

	// fallback
	return {
		type: DataGridType.TABLE,
		props: {
			...base,
			...paginationProps,
			...rest,
		},
	};
}
