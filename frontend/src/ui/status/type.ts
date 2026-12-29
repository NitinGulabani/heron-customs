import { DEFAULT_COLOR_CONFIG, STATUS_CONFIG_MAP } from "./constant";

type StatusColor = "yellow" | "green" | "red" | "blue" | "gray";

type StatusCardProps = {
	label: string;
	value: React.ReactNode;
	color?: keyof typeof DEFAULT_COLOR_CONFIG;
	className?: string;
	config?: {
		border: string;
		bg: string;
		text: string;
	};
	status?: string;
	type?: keyof typeof STATUS_CONFIG_MAP;
};

type StatusCardGroupProps = {
	counts: Record<string, number>;
	type?: keyof typeof STATUS_CONFIG_MAP;
	className?: string;
};

type StatusBadgeProps = {
	value?: boolean;
	trueLabel?: string;
	falseLabel?: string;
	trueClassName?: string;
	falseClassName?: string;
	className?: string;
};

type ColorType = { bg: string; text: string; border?: string };

export type {
	ColorType,
	StatusCardProps,
	StatusColor,
	StatusCardGroupProps,
	StatusBadgeProps,
};
