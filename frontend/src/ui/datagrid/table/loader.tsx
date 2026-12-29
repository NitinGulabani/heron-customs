import { LoaderProps } from "./type";

const TableLoader = ({ rows = 7, columnsLength }: LoaderProps) => {
	const columnCount = Math.min(columnsLength, 7);

	const gridStyle = {
		gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
	};

	return (
		<div className="w-full rounded-xl border border-tableBorder bg-table overflow-hidden">
			{/* Header Skeleton */}
			<div
				className="grid px-6 py-4 border-b border-tableBorder gap-4"
				style={gridStyle}
			>
				{Array.from({ length: columnCount }).map((_, i) => (
					<div key={i} className="h-4 w-24 loader" />
				))}
			</div>

			{/* Rows */}
			{Array.from({ length: rows }).map((_, rowIndex) => (
				<div
					key={rowIndex}
					className="grid items-center px-6 py-4 border-b border-tableBorder gap-4"
					style={gridStyle}
				>
					{Array.from({ length: columnCount }).map((_, colIndex) => (
						<div key={colIndex} className="h-4 w-full loader" />
					))}
				</div>
			))}
		</div>
	);
};

export default TableLoader;
