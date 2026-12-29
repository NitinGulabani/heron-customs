import { Placement } from "@floating-ui/react";
import { ReactElement, ReactNode } from "react";

type TooltipVariant = "dark" | "light";
type TooltipProps = {
	content: ReactNode;
	children: ReactElement<any>;
	placement?: Placement;
	openDelay?: number;
	closeDelay?: number;
	variant?: TooltipVariant;
	disabled?: boolean;
};

export type { TooltipProps, TooltipVariant };
