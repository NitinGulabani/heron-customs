"use client";

import { IconButton } from "../button";

import { SidebarProps } from "./type";

const Sidebar = ({
  open,
  onClose,
  children,
  placement = "right",
  offcanvas = false,
  title,
  width = "w-96",
  closeButton = true,
  overlay = true,
  className = "",
}: SidebarProps) => {
  const placementClass = placement === "left" ? "left-0" : "right-0";

  const hiddenClass =
    placement === "left" ? "-translate-x-full" : "translate-x-full";

  const visibleClass = "translate-x-0";

  const offcanvasClass = [
    "fixed inset-0 z-40 bg-background/50 transition-opacity duration-300",
    open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
  ].join(" ");

  return (
    <>
      {offcanvas && overlay && (
        <div className={offcanvasClass} onClick={onClose} />
      )}

      <aside
        aria-hidden={!open}
        className={[
          "fixed top-0 z-50 flex h-screen flex-col bg-background shadow-xl",
          placementClass,
          width,
          "transition-transform duration-300 ease-in-out",
          offcanvas ? (open ? visibleClass : hiddenClass) : "",
          !open && !offcanvas ? "hidden" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {(title || closeButton) && (
          <div className="flex shrink-0 items-center justify-between border-b border-border p-4">
            {title && <h2 className="text-lg font-semibold">{title}</h2>}

            {closeButton && (
              <IconButton
                icon="close"
                title="Close"
                size="xs"
                onClick={onClose}
              />
            )}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-visible">{children}</div>
      </aside>
    </>
  );
};

export default Sidebar;
