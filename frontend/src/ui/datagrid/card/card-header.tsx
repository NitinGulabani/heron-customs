import CardActions from "./card-actions";
import { CardHeaderProps } from "./type";

export const CardHeader = <T extends { id: string | number }>({
	title,
	template,
	row,
	actions,
	hasActions = true,
}: CardHeaderProps<T>) => {
	if (template) return template(row);

	return (
		<div className="flex items-center justify-between">
			<h3 className="text-sm font-semibold">{title}</h3>

			{hasActions && actions && actions?.length > 0 && (
				<CardActions row={row} actions={actions} />
			)}
		</div>
	);
};
