"use client";

import { Badge, Icon, Image } from "@/ui";

import { DateTime, IconButton } from "@/components/toolkit";

import { BranchOverviewProps } from "./type";

const BranchOverview = ({
  name,
  companyName,
  logo,
  lastUpdated,
  isActive,
  isMain,
  isCurrent,
  onEdit,
}: BranchOverviewProps) => {
  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Information */}
        <div className="flex min-w-0 items-center gap-4">
          {logo ? (
            <Image
              src={logo}
              alt={companyName || "Company"}
              title={companyName || "Company"}
              className="size-14 shrink-0 object-cover"
              radius="lg"
            />
          ) : (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon icon="branch" size={22} className="text-primary" />
            </div>
          )}

          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold">{name || "N/A"}</h2>

            {companyName && (
              <p className="mt-0.5 truncate text-sm font-medium text-muted-foreground">
                {companyName}
              </p>
            )}
          </div>
        </div>

        {/* Details + Actions */}
        <div className="flex min-w-0 flex-col gap-4 md:items-end">
          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <IconButton
              permission="branch.update"
              icon="edit"
              title="Edit"
              size="sm"
              onClick={onEdit}
              className="text-primary bg-primary/10 hover:bg-primary/20"
            />
          </div>

          {/* Branch details */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Last Updated
              </p>

              <DateTime value={lastUpdated} className="text-sm font-medium" />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Status
              </p>

              <div className="mt-0.5 flex items-center gap-2">
                <Badge
                  variant={isActive ? "success" : "error"}
                  label={isActive ? "Active" : "Inactive"}
                />

                {isMain && <Badge variant="primary" label="Main" />}

                {isCurrent && <Badge variant="info" label="Current" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BranchOverview;
