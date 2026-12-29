import { ReactNode } from "react";

type TabContextType = {
	value: string;
	setValue: (v: string) => void;
};

type TabProps = {
	value?: string;
	onValueChange?: (tab: string) => void;
	defaultValue: string;
	children: ReactNode;
	className?: string;
};

type ListProps = {
	children: ReactNode;
	className?: string;
};

type TriggerProps = {
	value: string;
	children: ReactNode;
	className?: string;
};

type PanelsProps = {
	children: ReactNode;
	className?: string;
};
type PanelProps = {
	value: string;
	children: ReactNode;
	className?: string;
};

type LayoutProps = {
	children: ReactNode;
	className?: string;
	title?: string;
	description?: string;
};

export type {
	TabContextType,
	TabProps,
	ListProps,
	TriggerProps,
	PanelsProps,
	PanelProps,
	LayoutProps,
};
