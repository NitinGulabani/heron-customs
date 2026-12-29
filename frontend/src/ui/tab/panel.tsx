import { AnimatePresence } from "framer-motion";
import { useTab } from "./context";
import { PanelProps, PanelsProps } from "./type";
import { motion } from "framer-motion";

const Panels = ({ children, className }: PanelsProps) => {
	return <div className={`mt-4 ${className}`}>{children}</div>;
};

const Panel = ({ value, children, className }: PanelProps) => {
	const ctx = useTab();
	const active = ctx.value === value;

	return (
		<AnimatePresence mode="wait">
			{active && (
				<motion.div
					key={value}
					initial={{ opacity: 0, y: 6 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -6 }}
					transition={{ duration: 0.15 }}
					className={className}
				>
					{children}
				</motion.div>
			)}
		</AnimatePresence>
	);
};

export { Panel, Panels };
