"use client";

import { Badge, Detail, Section } from "@/ui";

import { DateTime } from "@/components/toolkit";

import { JobRoleDetailProps } from "./type";

const JobRoleDetail = ({ data }: JobRoleDetailProps) => {
  return (
    <div className="flex flex-col gap-5">
      {/* Designation */}
      <div className="rounded-lg border border-border bg-background">
        <div className="p-6">
          {/* Designation Header */}
          <div className="flex items-center justify-between gap-5">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold">
                {data.name || "-"}
              </h2>

              {data.key && (
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {data.key}
                </p>
              )}
            </div>

            <Badge
              variant={data.isActive ? "success" : "error"}
              label={data.isActive ? "Active" : "Inactive"}
            />
          </div>

          {/* Designation Details */}
          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-border pt-6 sm:grid-cols-2">
            <Detail
              label="Created At"
              value={<DateTime value={data.createdAt} />}
            />

            <Detail
              label="Last Updated"
              value={<DateTime value={data.updatedAt} />}
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <Section title="Description">
        <Detail label="Description" value={data.description} />
      </Section>
    </div>
  );
};

export default JobRoleDetail;
