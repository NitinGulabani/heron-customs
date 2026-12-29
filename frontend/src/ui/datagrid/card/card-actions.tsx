"use client";

import { useRef } from "react";
import { Button } from "../../button";
import { Icon, IconKey } from "../../icon";
import { CardActionsProps } from "./type";
import { useCardActionsStore } from "./store";

function CardActions<T extends { id: string | number }>({
	row,
	actions,
	icon,
}: CardActionsProps<T>) {
	const { activeId, setActiveId } = useCardActionsStore();

	const isOpen = activeId === row.id;
	const resolvedIcon = (icon ?? "moreVertical") as IconKey;

	// 🔹 fix flicker with delay
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);

	const handleEnter = () => {
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}
		setActiveId(row.id);
	};

	const handleLeave = () => {
		timeoutRef.current = setTimeout(() => {
			setActiveId(null);
		}, 120); // small delay = smooth UX
	};

	return (
		<div
			className="relative"
			onMouseEnter={handleEnter}
			onMouseLeave={handleLeave}
		>
			{/* Trigger */}
			<button
				onClick={() => setActiveId(isOpen ? null : row.id)}
				className="p-2 rounded-md bg-transparent hover:text-white/60"
			>
				<Icon icon={resolvedIcon} />
			</button>

			{/* Dropdown */}
			{isOpen && (
				<div
					className="absolute right-0 mt-2 min-w-36 bg-neutral-800/90 backdrop-blur-md text-gray-200 shadow-xl rounded-xl overflow-hidden z-50 border border-white/10"
					onMouseEnter={handleEnter}
					onMouseLeave={handleLeave}
				>
					<ul className="text-sm">
						{actions.map((action, index) => {
							const disabled =
								typeof action.disabled === "function"
									? action.disabled(row)
									: action.disabled;

							const loading =
								typeof action.loading === "function"
									? action.loading(row)
									: action.loading;

							return (
								<li
									key={action.key}
									className={
										index !== actions.length - 1
											? "border-b border-neutral-800/10"
											: ""
									}
								>
									<Button
										onClick={() => {
											if (!disabled) {
												action.onClick(row);
												setActiveId(null);
											}
										}}
										label={action.title}
										icon={action.icon}
										disabled={disabled}
										loading={loading}
										permission={action.permission}
										classes={`w-full justify-start bg-neutral-900/30 hover:bg-neutral-800/20b ${
											action.className ?? ""
										}`}
										iconClasses={action.className}
									/>
								</li>
							);
						})}
					</ul>
				</div>
			)}
		</div>
	);
}

export default CardActions;
