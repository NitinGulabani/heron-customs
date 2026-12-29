import { DataGridActionsProps } from "./type";
import { IconButton } from "../../button";

const TableRowActions = <T,>({ row, actions }: DataGridActionsProps<T>) => {
	return (
		<div className="flex items-center gap-3 relative">
			{actions.map((action) => {
				return (
					<IconButton
						key={action.key}
						disabled={
							typeof action.disabled === "function"
								? action.disabled(row)
								: action.disabled
						}
						onClick={() => action.onClick(row)}
						iconClassName={action.className}
						icon={action?.icon}
						loading={
							typeof action.loading === "function"
								? action.loading(row)
								: action.loading
						}
						className={action?.buttonProps?.className}
						size={action?.buttonProps?.size ?? "xs"}
						title={action.title}
						permission={action.permission}
					/>
				);
			})}
		</div>
	);
};

export default TableRowActions;
