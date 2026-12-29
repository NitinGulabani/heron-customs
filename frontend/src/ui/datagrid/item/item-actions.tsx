"use client";

import { useRef } from "react";
import { Button } from "../../button";
import { useItemActionStore } from "./store";
import { ItemActionsProps } from "./type";
import { Icon } from "@/ui/icon";

export function ItemActions<T extends { id: string | number }>({ row, actions = [], icon }: ItemActionsProps<T>) {
  const { activeId, setActiveId } = useItemActionStore();

  const isOpen = activeId === row.id;

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveId(row.id);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveId(null);
    }, 120);
  };

  if (!actions.length) return null;

  return (
    <div className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <button onClick={() => setActiveId(isOpen ? null : row.id)} className="p-1.5 rounded-md hover:bg-white/5">
        <Icon icon={"moreVertical"} />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 min-w-32 bg-neutral-900/90 backdrop-blur-md text-gray-200 shadow-lg rounded-lg overflow-hidden z-50 border border-white/10"
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
        >
          <ul className="text-sm">
            {actions.map((action) => {
              const disabled = typeof action.disabled === "function" ? action.disabled(row) : action.disabled;

              const loading = typeof action.loading === "function" ? action.loading(row) : action.loading;

              return (
                <li key={action.key}>
                  <Button
                    onClick={() => {
                      if (!disabled) {
                        action.onClick(row);
                        setActiveId(null);
                      }
                    }}
                    label={action.title}
                    icon={action.icon}
                    disabled={disabled}
                    loading={loading}
                    permission={action.permission}
                    className="w-full justify-start bg-transparent hover:bg-white/5"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
