import { ColumnProps } from "./type";

function Column({ value, sort, className, fallback = "Unknown" }: ColumnProps) {
	const displayValue =
		value === null || value === undefined || value === ""
			? fallback
			: value;

	return (
		<th className={`px-4 py-3 ${className ?? ""}`}>
			{displayValue}
			{sort && <span className="ml-1">⇅</span>}
		</th>
	);
}

export { Column };
