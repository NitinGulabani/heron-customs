"use client";

import { OverviewProps } from "./type";

const Overview = ({ items = [], classes }: OverviewProps) => {
	if (!items.length) return null;

	return (
		<div
			className={`
		grid gap-5 w-full justify-center
		[grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]
	`}
		>
			{items.map((item, index) => (
				<OverviewItem
					key={item.id ?? index}
					title={item.title}
					count={item.count}
				/>
			))}
		</div>
	);
};

const OverviewItem = ({
	title,
	count,
}: {
	title: string;
	count: number | string | React.ReactNode;
}) => {
	const displayValue =
		typeof count === "number" ? count.toLocaleString() : count;

	return (
		<div className="group w-full rounded-2xl p-5 border border-border bg-muted transition-all duration-300 hover:border-primary ">
			<p className="text-xs uppercase tracking-wide text-muted-foreground">
				{title}
			</p>

			<h2 className="mt-3 text-lg font-medium text-foreground transition-all duration-300 group-hover:translate-x-1">
				{displayValue}
			</h2>

			<div className="mt-4 h-[2px] w-0 bg-primary/40 transition-all duration-300 group-hover:w-full" />
		</div>
	);
};

export { Overview, OverviewItem };
