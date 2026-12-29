import CardActions from "./card-actions";
import { CardFooterProps } from "./type";

export const CardFooter = <T extends { id: string | number }>({
	row,
	actions,
	template,
}: CardFooterProps<T>) => {
	// 🔹 custom template wins
	if (template) return template(row);

	// 🔹 default behavior
	if (!actions?.length) return null;

	return (
		<div className="flex items-center justify-between pt-2 border-t border-neutral-700">
			<CardActions row={row} actions={actions} />
		</div>
	);
};
