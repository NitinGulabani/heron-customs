"use client";

import { Icon } from "../../icon";
import { EmptyProps } from "./type";
import { useTheme } from "../../theme";

const Empty = ({ icon, message = "No items found", className }: EmptyProps) => {
	const { empty } = useTheme();

	return (
		<div
			className={`flex flex-col items-center justify-center gap-3 py-10 text-center ${empty.className} ${className}`}
		>
			{icon && <Icon icon={icon} className="text-3xl opacity-70" />}
			<span className="text-base font-medium">{message}</span>
		</div>
	);
};

export default Empty;
