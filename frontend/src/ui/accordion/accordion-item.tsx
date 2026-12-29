"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "../icon";
import { AccordionItemProps } from "./type";

const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  children,
  icon,
  badge,
  disabled,
  open,
  onToggle,

  active = false,

  itemClasses = "",
  headerClasses = "",
  titleClasses = "",
  contentClasses = "",
  arrowClasses = "",

  activeItemClasses = "",
  activeHeaderClasses = "",
  activeTitleClasses = "",
  activeContentClasses = "",
  activeArrowClasses = "",
}) => {
  return (
    <div
      className={`
                accordion-item
                ${itemClasses}
                ${active ? activeItemClasses : ""}
                ${disabled ? "pointer-events-none opacity-60" : ""}
            `}
      data-open={active}
    >
      <button
        type="button"
        onClick={onToggle}
        className={`
                    accordion-header
                    ${headerClasses}
                    ${active ? activeHeaderClasses : ""}
                `}
      >
        <div
          className={`
                        accordion-title
                        ${titleClasses}
                        ${active ? activeTitleClasses : ""}
                    `}
        >
          {icon && <Icon icon={icon} className="size-6 shrink-0 text-primary" />}

          <span>{title}</span>

          {badge}
        </div>

        <Icon
          icon={"chevronDown"}
          className={`
                        accordion-arrow
                        transition-transform duration-300
                        ${open ? "rotate-180" : ""}
                        ${arrowClasses}
                        ${active ? activeArrowClasses : ""}
                    `}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="accordion-content"
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: 0.25,
            }}
          >
            <div
              className={`
                                accordion-body
                                ${contentClasses}
                                ${active ? activeContentClasses : ""}
                            `}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccordionItem;
