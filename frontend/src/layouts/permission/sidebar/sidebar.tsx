"use client";

import { useEffect, useState } from "react";

import { useApi, useSearch } from "@/hooks";

import { Toolbar } from "@/components/toolkit";

import { Empty } from "@/ui/error/empty";

import { UserRole } from "@/enums/user";

import { AssignSidebarProps } from "./type";
import { AssignType } from "../type";

import { useUser } from "@/stores/user";

const AssignSidebar = ({
  type,
  selectedId,
  onTypeChange,
  onSelect,
}: AssignSidebarProps) => {
  const { user } = useUser();

  const { search, setSearch } = useSearch();

  const isAdmin = user?.role?.key === UserRole.ADMIN;
  const isSuperAdmin = user?.role?.key === UserRole.SUPER_ADMIN;

  const [lastSelected, setLastSelected] = useState<Record<AssignType, number>>({
    role: 0,
    jobRole: 0,
    user: 0,
  });

  /**
   * --------------------------------------------------------------------------
   * Ensure correct default type based on logged-in user
   * --------------------------------------------------------------------------
   */

  useEffect(() => {
    if (isAdmin && type === "role") {
      onTypeChange("jobRole");
      onSelect(0);
      setSearch("");
    }

    if (isSuperAdmin && type === "jobRole") {
      onTypeChange("role");
      onSelect(0);
      setSearch("");
    }
  }, [isAdmin, isSuperAdmin, type, onTypeChange, onSelect, setSearch]);

  /**
   * --------------------------------------------------------------------------
   * Role
   * --------------------------------------------------------------------------
   */

  const roleQuery = useApi({
    endpoint: "role.search",
    query: search
      ? {
          search,
        }
      : undefined,
    enabled: type === "role" && isSuperAdmin,
  });

  /**
   * --------------------------------------------------------------------------
   * Job Role
   * --------------------------------------------------------------------------
   */

  const jobRoleQuery = useApi({
    endpoint: "jobRole.search",
    query: search
      ? {
          search,
        }
      : undefined,
    enabled: type === "jobRole" && isAdmin,
  });

  /**
   * --------------------------------------------------------------------------
   * User
   * --------------------------------------------------------------------------
   */

  const userQuery = useApi({
    endpoint: "user.search",
    query: search
      ? {
          search,
        }
      : undefined,
    enabled: type === "user",
  });

  /**
   * --------------------------------------------------------------------------
   * Items
   * --------------------------------------------------------------------------
   */

  const items =
    type === "role"
      ? (roleQuery.data ?? [])
      : type === "jobRole"
        ? (jobRoleQuery.data ?? [])
        : (userQuery.data ?? []);

  /**
   * --------------------------------------------------------------------------
   * Select first / remembered item
   * --------------------------------------------------------------------------
   */

  useEffect(() => {
    if (!items.length) {
      onSelect(0);
      return;
    }

    const lastId = lastSelected[type];

    const lastItemExists = items.some(
      (item: any) => Number(item.id) === lastId,
    );

    if (lastItemExists) {
      if (selectedId !== lastId) {
        onSelect(lastId);
      }

      return;
    }

    const firstId = Number(items[0].id);

    setLastSelected((current) => ({
      ...current,
      [type]: firstId,
    }));

    if (selectedId !== firstId) {
      onSelect(firstId);
    }
  }, [items, type, lastSelected, selectedId, onSelect]);

  /**
   * --------------------------------------------------------------------------
   * Type change
   * --------------------------------------------------------------------------
   */

  const handleTypeChange = (value: AssignType) => {
    onTypeChange(value);
    onSelect(0);
    setSearch("");
  };

  /**
   * --------------------------------------------------------------------------
   * Item select
   * --------------------------------------------------------------------------
   */

  const handleSelect = (id: number) => {
    setLastSelected((current) => ({
      ...current,
      [type]: id,
    }));

    onSelect(id);
  };

  /**
   * --------------------------------------------------------------------------
   * Empty message
   * --------------------------------------------------------------------------
   */

  const emptyMessage =
    type === "role"
      ? "No roles found"
      : type === "jobRole"
        ? "No job roles found"
        : "No users found";

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border">
      {/* Tabs */}
      <div className="flex shrink-0 items-center border-b border-border px-3">
        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => handleTypeChange("role")}
            className={[
              "border-b-2 px-3 py-3 text-sm font-medium",
              type === "role"
                ? "border-primary text-primary"
                : "border-transparent text-foreground",
            ].join(" ")}
          >
            Roles
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={() => handleTypeChange("jobRole")}
            className={[
              "border-b-2 px-3 py-3 text-sm font-medium",
              type === "jobRole"
                ? "border-primary text-primary"
                : "border-transparent text-foreground",
            ].join(" ")}
          >
            Job Roles
          </button>
        )}

        <button
          type="button"
          onClick={() => handleTypeChange("user")}
          className={[
            "border-b-2 px-3 py-3 text-sm font-medium",
            type === "user"
              ? "border-primary text-primary"
              : "border-transparent text-foreground",
          ].join(" ")}
        >
          Users
        </button>
      </div>

      {/* Search */}
      <div className="shrink-0 border-b border-border p-3">
        <Toolbar search={search} onSearch={setSearch} />
      </div>

      {/* List */}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {items.length === 0 ? (
          <Empty icon="folderOpen" message={emptyMessage} />
        ) : (
          <div className="space-y-2">
            {items.map((item: any) => {
              const active = Number(item.id) === selectedId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(Number(item.id))}
                  className={[
                    "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/40 hover:bg-muted/50",
                  ].join(" ")}
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold">
                    {item.name?.charAt(0)?.toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {item.name}
                    </div>

                    {type === "user" && item.phone && (
                      <div className="mt-0.5 truncate text-xs text-muted-foreground">
                        {item.phone}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignSidebar;
