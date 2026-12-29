"use client";

import { LayoutProps } from "./type";
import { useTheme } from "../theme";

const Layout = ({ children, className, title, description }: LayoutProps) => {
	const { tab } = useTheme();

	return (
		<div
			className={`
				p-4 rounded-[var(--radius-md)]
				${tab.className}
				${className}
			`}
		>
			{title && (
				<h3 className={`text-sm font-semibold mb-1 ${tab.titleClassName}`}>
					{title}
				</h3>
			)}

			{description && (
				<p className={`text-xs mb-4 ${tab.descriptionClassName}`}>
					{description}
				</p>
			)}

			<div className="space-y-4">{children}</div>
		</div>
	);
};

export { Layout };
