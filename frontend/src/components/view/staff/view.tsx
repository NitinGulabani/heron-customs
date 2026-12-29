"use client";

import { Avatar, Badge, Detail } from "@/ui";

import { DateTime, Phone } from "@/components/toolkit";

import { capitalize } from "@/lib/formatter";

import { StaffDetailProps } from "./type";

const StaffDetail = ({ data }: StaffDetailProps) => {
  return (
    <div className="flex flex-col gap-5">
      {/* Staff */}
      <div className="rounded-lg border border-border bg-background">
        <div className="p-6">
          {/* Staff Header */}
          <div className="flex items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-5">
              <Avatar
                src={data.avatar?.url}
                name={data.name}
                size="xl"
              />

              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold">
                  {data.name || "-"}
                </h2>

                {data.phone && (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    <Phone value={data.phone} />
                  </p>
                )}
              </div>
            </div>

            <Badge
              label={capitalize(String(data.status ?? ""))}
              variant="contrast"
            />
          </div>

          {/* Staff Details */}
          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Email" value={data.email} />

            <Detail label="Designation" value={data.jobRole?.name} />

            <Detail label="Role" value={data.role?.name} />

            <Detail
              label="Last Login"
              value={<DateTime value={data.lastLoginAt} />}
            />

            <Detail
              label="Created At"
              value={<DateTime value={data.createdAt} />}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDetail;
