"use client";

import { useMemo, useState } from "react";
import { Pagination } from "../pagination";
import { ItemActions } from "./item-actions";
import { ItemGridProps } from "../type";

const ItemLayout = <T extends { id: string | number }>({
	data,
	render,
	showActions = false,
	showGrid = false,
	column = 4,

	pagination = true,
	pageSizeOptions = [10, 20, 50],
	total,
	server = false,
	onPageChange,
	actions,
}: ItemGridProps<T>) => {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

	const computedTotal = server ? total : data.length;

	const paginatedData = useMemo(() => {
		if (!pagination) return data;
		const start = (page - 1) * pageSize;
		return data.slice(start, start + pageSize);
	}, [data, page, pageSize, pagination]);

	const handlePageChange = (p: number) => {
		setPage(p);
		if (server) onPageChange?.({ page: p, pageSize });
	};

	const handlePageSizeChange = (size: number) => {
		setPageSize(size);
		setPage(1);
		if (server) onPageChange?.({ page: 1, pageSize: size });
	};

	// grid config
	const maxCols = Math.max(1, Math.min(column, 6));

	const getGridClass = (cols: number) => {
		const map = {
			1: "grid-cols-1",
			2: "grid-cols-1 sm:grid-cols-2",
			3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
			4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
			5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
			6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
		};

		return map[cols as keyof typeof map] || map[3];
	};

	const gridClass = getGridClass(maxCols);

	return (
		<div className="space-y-4 w-full">
			{/* GRID / LIST */}
			<div
				className={
					showGrid ? `grid gap-4 ${gridClass}` : "flex flex-col gap-3"
				}
			>
				{paginatedData.map((row) => {
					const resolvedActions =
						showActions && Array.isArray(actions) ? actions : [];

					if (render) {
						return <>{render(row, resolvedActions)}</>;
					}

					// fallback item (minimal default)
					return (
						<div
							key={row.id}
							className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-[#15151A]"
						>
							<span className="text-sm text-white">{row.id}</span>

							{showActions && (
								<ItemActions
									row={row}
									actions={resolvedActions}
								/>
							)}
						</div>
					);
				})}
			</div>

			{/* PAGINATION */}
			{pagination && (
				<Pagination
					page={page}
					pageSize={pageSize}
					total={computedTotal ?? 0}
					pageSizeOptions={pageSizeOptions}
					onPageChange={handlePageChange}
					onPageSizeChange={handlePageSizeChange}
				/>
			)}
		</div>
	);
};

export default ItemLayout;
