import { Skeleton } from "../../skeleton";

const CardLayoutLoader = ({
	column = 4,
	count,
}: {
	column?: number;
	count?: number;
}) => {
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

		return map[cols as keyof typeof map] || map[4];
	};

	const gridClass = getGridClass(maxCols);

	const items = Array.from({ length: count || maxCols * 2 });

	return (
		<div className={`grid gap-4 ${gridClass} w-full`}>
			{items.map((_, i) => (
				<div
					key={i}
					className="rounded-xl border border-[var(--color-bg-primary)] p-4 space-y-3"
				>
					{/* Header */}
					<div className="flex items-center gap-3">
						<Skeleton className="h-10 w-10 rounded-full" />
						<div className="space-y-2 w-full">
							<Skeleton className="h-3 w-1/2" />
							<Skeleton className="h-3 w-1/3" />
						</div>
					</div>

					{/* Content */}
					<div className="space-y-2">
						<Skeleton className="h-3 w-full" />
						<Skeleton className="h-3 w-5/6" />
						<Skeleton className="h-3 w-2/3" />
					</div>

					{/* Footer */}
					<div className="flex justify-between items-center">
						<Skeleton className="h-6 w-16 rounded-md" />
						<Skeleton className="h-6 w-10 rounded-md" />
					</div>
				</div>
			))}
		</div>
	);
};

export default CardLayoutLoader;
