"use client";

import { Badge, Detail, Image, Section } from "@/ui";
import { DataGrid } from "@/ui/dynamic";

import { DataGridType } from "@/ui/enum";

import { DateTime } from "@/components/toolkit";

import { CompanyDetailProps } from "./type";
import { ColumnType } from "@/ui/type";
import { CompanyTaxes } from "@/types/company";

const CompanyView: React.FC<CompanyDetailProps> = ({ data }) => {
  const taxes = data?.taxes ?? [];

  const taxColumns: ColumnType<CompanyTaxes>[] = [
    {
      header: "Tax Name",
      key: "name",
      render: (value: string) => value || "-",
    },
    {
      header: "Rate",
      key: "taxRate",
      render: (value: number) => `${value ?? 0}%`,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Company */}
      <div className="rounded-lg border border-border bg-background">
        <div className="p-6">
          {/* Company Header */}
          <div className="flex items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-5">
              <Image
                src={data?.logoUpload?.url ?? ""}
                title="Company Logo"
                className="size-24 shrink-0 object-cover shadow-sm"
                preview
                radius="full"
              />

              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold">
                  {data?.name || "-"}
                </h2>

                {data?.brandName && (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {data.brandName}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Badge
                variant={data?.isActive ? "success" : "error"}
                label={data?.isActive ? "Active" : "Inactive"}
              />

              {data?.isCurrent && <Badge variant="info" label="Current" />}
            </div>
          </div>

          {/* Company Details */}
          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Tax Type" value={data?.businessLabel} />

            <Detail label="Tax Number" value={data?.businessNumber} />

            <Detail
              label="Created At"
              value={<DateTime value={data?.createdAt} />}
            />

            <Detail
              label="Last Updated"
              value={<DateTime value={data?.updatedAt} />}
            />
          </div>
        </div>
      </div>

      {/* Taxes */}
      <Section title="Company Taxes">
        <DataGrid
          type={DataGridType.TABLE}
          data={taxes}
          columns={taxColumns}
          total={taxes.length}
          pagination={false}
          error={!taxes.length}
        />
      </Section>
    </div>
  );
};

export default CompanyView;
