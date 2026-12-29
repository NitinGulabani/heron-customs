"use client";

import { TableHeaderProps } from "./type";
import { useTableContext } from "./context";
import { useTheme } from "../../theme";

function TableHeader<T extends { id: string | number }>({
	children,
}: TableHeaderProps) {
	const { table } = useTheme();
	const { data, selection, columns } = useTableContext<T>();
	const { toggleAll, selectedRows, enable } = selection;

	return (
		<>
			<thead className={`uppercase text-xs tracking-wider ${table.headerClassName}`}>
				{children ? (
					children
				) : (
					<tr>
						{enable && (
							<th className="px-4 py-3">
								<input
									type="checkbox"
									className="h-4 w-4"
									checked={
										data.length > 0 &&
										data.every((row) =>
											selectedRows.has(row.id),
										)
									}
									onChange={toggleAll}
								/>
							</th>
						)}

						{columns.map((col, index) => (
							<th key={index} className="px-4 py-3 text-nowrap">
								{col.header}
							</th>
						))}
					</tr>
				)}
			</thead>
		</>
	);
}

export default TableHeader;
