import { useTab } from "./context";
import { TriggerProps } from "./type";
import { motion } from "framer-motion";
const Trigger = ({ value, children, className }: TriggerProps) => {
  const ctx = useTab();
  const active = ctx.value === value;

  return (
    <button
      onClick={() => ctx.setValue(value)}
      className={`
				relative px-4 py-2 text-sm 
				transition-all duration-150
								${active ? "bg-transparent dark:text-primary text-primary-foreground" : "bg-transparent border-transparent dark:text-primary text-primary-foreground"}
				${className}
			`}
    >
      {children}

      {active && (
        <motion.div
          layoutId="tab-indicator"
          className="absolute bottom-[-9px] left-0 right-0 h-[2px] dark:bg-primary bg-primary-foreground rounded"
        />
      )}
    </button>
  );
};

export { Trigger };
