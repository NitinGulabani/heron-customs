"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { Icon } from "../icon";
import RedirectLink from "../link";

import { DropdownProps } from "./type";
import { placementMap } from "./constant";

const Dropdown: React.FC<DropdownProps> = ({
  children,
  header,
  footer,
  items,
  width = "w-fit",
  placement = "bottom-end",
  className = "",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((prev) => !prev)}>{children}</div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`absolute z-50 overflow-hidden rounded-md border border-border bg-background text-foreground shadow-lg ${placementMap[placement]} ${width} ${className}`}
          >
            {header && (
              <div className="border-b border-border p-3">{header}</div>
            )}

            {items.map((item, index) => {
              if (item.divider) {
                return (
                  <div key={index} className="my-1 border-t border-border" />
                );
              }

              const itemClass = `flex w-full items-center gap-3 px-4 py-2.5 text-sm ${
                item.danger ? "text-red-500 hover:bg-muted" : "hover:bg-muted"
              } ${item.disabled ? "cursor-not-allowed opacity-40" : ""}`;

              const body = (
                <>
                  {item.icon && <Icon icon={item.icon} className="text-base" />}
                  <span>{item.label}</span>
                </>
              );

              if (item.link) {
                return (
                  <RedirectLink
                    key={index}
                    {...item.link}
                    className={itemClass}
                    onClick={() => setOpen(false)}
                  >
                    {body}
                  </RedirectLink>
                );
              }

              return (
                <button
                  key={index}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                  className={itemClass}
                >
                  {body}
                </button>
              );
            })}

            {footer && (
              <div className="border-t border-border p-3">{footer}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dropdown;
