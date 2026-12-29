import { Detail } from "../../detail";
import { CardContentProps } from "./type";

export const CardContent = <T,>({
	data,
	template,
	labelFormatter,
}: CardContentProps<T>) => {
	// 🔹 custom template wins
	if (template) return template(data ?? {});

	if (!data) return null;

	return (
		<div className="grid grid-cols-2 gap-2">
			{Object.entries(data).map(([key, value]) => {
				const formattedLabel = labelFormatter
					? labelFormatter(key as keyof T)
					: key;

				return (
					<Detail
						key={key}
						label={formattedLabel}
						value={value as any}
					/>
				);
			})}
		</div>
	);
};
