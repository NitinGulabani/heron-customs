"use client";

import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  useHover,
  useFocus,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
} from "@floating-ui/react";
import { cloneElement, useState } from "react";
import type { TooltipProps } from "./type";
import { useTheme } from "../theme";

const Tooltip = ({
  content,
  children,
  placement = "bottom",
  openDelay = 300,
  closeDelay = 100,
  variant = "dark",
  disabled = false,
}: TooltipProps) => {
  const { tooltip } = useTheme();
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    middleware: [offset(8), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const hover = useHover(context, {
    delay: { open: openDelay, close: closeDelay },
    enabled: !disabled,
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "tooltip" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  if (disabled) return children;
  return (
    <>
      {cloneElement(children, {
        ref: refs.setReference,
        ...getReferenceProps(children.props),
      })}

      <FloatingPortal>
        {open && content && (
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className={`z-10 w-[240px] max-w-[calc(100vw-16px)] whitespace-normal break-words rounded-md px-3 py-2 text-xs shadow-lg
						${tooltip[variant]}`}
            {...getFloatingProps()}
          >
            <div dangerouslySetInnerHTML={{ __html: content }} />
          </div>
        )}
      </FloatingPortal>
    </>
  );
};

export default Tooltip;
