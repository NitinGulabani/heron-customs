import { useState } from "react";

import { Link, Icon, Avatar, Button, IconButton } from "@/ui";

import { useRedirect } from "@/hooks";

import { useAccess } from "@/components/toolkit";

import { useUser } from "@/stores/user";

import { itemClass, MENU_ITEMS } from "./constant";
import { MenuItem } from "./type";

const Sidebar = ({
  collapsed,
  isMobile,
  onClose,
  onExpand,
  onLogout,
}: {
  collapsed: boolean;
  isMobile: boolean;
  onClose: () => void;
  onExpand: () => void;
  onLogout: () => void;
}) => {
  const { user } = useUser();
  const { isActive } = useRedirect();
  const { can } = useAccess();

  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const handleNavigate = () => {
    if (isMobile) {
      onClose();
    }
  };

  const canAccess = (item: Pick<MenuItem, "permission" | "role">) => {
    const role = String(user?.role ?? "").toUpperCase();

    if (item.role?.length && !item.role.includes(role)) {
      return false;
    }

    if (!can(item.permission)) {
      return false;
    }

    return true;
  };

  return (
    <aside className="dark sidebar-container flex h-full flex-col text-foreground">
      <div
        className={`flex items-center gap-3 border-b border-border px-3 py-4 ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <Avatar
          name={user?.name}
          src={undefined}
          size="md"
        />

        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name}</p>

            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
        {MENU_ITEMS.map((item) => {
          if (item.children) {
            if (!canAccess(item)) {
              return null;
            }

            const children = item.children.filter((child) => canAccess(child));

            // Don't show the parent group if no child is accessible.
            if (children.length === 0) {
              return null;
            }

            const open = openGroup === item.label;

            const childActive = children.some((child) => isActive(child.href));

            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    if (collapsed) {
                      onExpand();
                      setOpenGroup(item.label);
                      return;
                    }

                    setOpenGroup(open ? null : item.label);
                  }}
                  className={itemClass(childActive && (collapsed || !open), collapsed)}
                >
                  {collapsed && <Icon icon={item.icon} />}

                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>

                      <Icon
                        icon={open ? "chevronUp" : "chevronDown"}
                        size={16}
                      />
                    </>
                  )}
                </button>

                {open && !collapsed && (
                  <div className="mt-1 ml-4 flex flex-col gap-1">
                    {children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href ?? ""}
                        onClick={handleNavigate}
                        className={itemClass(isActive(child.href), false)}
                      >
                        <span>{child.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (!item.href || !canAccess(item)) {
            return null;
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavigate}
              className={itemClass(isActive(item.href), collapsed)}
            >
              {collapsed && <Icon icon={item.icon} />}

              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        {collapsed ? (
          <IconButton icon="logout" title="Logout" onClick={onLogout} />
        ) : (
          <Button
            label="Logout"
            icon="logout"
            variant="secondary"
            fullWidth
            onClick={onLogout}
          />
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
