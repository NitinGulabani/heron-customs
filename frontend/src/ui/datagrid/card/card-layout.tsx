"use client";
import { useMemo, useState } from "react";
import Card from "./card";
import { Pagination } from "../pagination";
import { CardGridProps } from "../type";
import CardLayoutLoader from "./loader";

const CardLayout = <T extends { id: any }>({
	data,
	render,
	pageSizeOptions = [10, 20, 50],
	pagination = true,
	total,
	server = false,
	onPageChange,
	showActions = false,
	actions,
	loading,
	column = 4,
	error,
	fallback,
}: CardGridProps<T>) => {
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

	const maxCols = Math.max(1, Math.min(column || 1, 6));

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
	if (loading) {
		return <CardLayoutLoader column={column} count={pageSize} />;
	}

	if (error || (!loading && !data.length)) {
		return (
			fallback ?? (
				<div className="p-6 text-center text-muted-foreground">
					No data available
				</div>
			)
		);
	}

	return (
		<div className="space-y-4 w-full">
			{/* GRID */}
			<div className={`grid gap-4 ${gridClass}`}>
				{paginatedData.map((row: T) =>
					render ? (
						<>
							{render(
								row,
								showActions && Array.isArray(actions)
									? actions
									: [],
							)}
						</>
					) : (
						<Card key={row.id} row={row} />
					),
				)}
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

export default CardLayout;
