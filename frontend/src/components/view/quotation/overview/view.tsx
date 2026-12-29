"use client";

import { DateTime, IconButton } from "@/components/toolkit";

import { Download } from "@/components/toolkit/download";

import { Icon, Image } from "@/ui";

import { useApi } from "@/hooks";
import { useUser } from "@/stores/user";

import { CompanyType } from "@/types/company";

import { modeLabel } from "../helper";

import { QuotationOverviewProps } from "./type";

const QuotationOverview = ({
  quotationNumber,
  quotationDate,
  lastUpdated,
  mode,
  quotationId,
  onEdit,
  onCopy,
  onConvertToInvoice,
  convertLoading,
  onWhatsapp,
  whatsappLoading,
  onPrint,
  printLoading,
}: QuotationOverviewProps) => {
  const { user } = useUser();

  const { data: companies } = useApi({
    endpoint: "company.list",
  });

  const company = companies?.find(
    (item: CompanyType) => item.id === user?.companyId,
  );
  const logo = company?.logoUpload?.url;

  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Information */}
        <div className="flex min-w-0 items-center gap-4">
          {logo ? (
            <Image
              src={logo}
              alt={company?.name || "Company"}
              title={company?.name || "Company"}
              className="size-14 shrink-0 object-cover"
              radius="lg"
            />
          ) : (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon icon="file" size={22} className="text-primary" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold">
              {company?.name || "N/A"}
            </h2>

            {company?.brandName && (
              <p className="mt-0.5 truncate text-sm font-medium text-muted-foreground">
                {company.brandName}
              </p>
            )}

            {/* {company?.businessNumber && (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                <span className="font-medium text-white">GST:</span>{" "}
                {company.businessNumber}
              </p>
            )} */}
          </div>
        </div>

        {/* Details + Actions */}
        <div className="flex min-w-0 flex-col gap-4 md:items-end">
          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <IconButton
              permission="quotation.update"
              icon="edit"
              title="Edit"
              size="sm"
              onClick={onEdit}
              className="text-primary bg-primary/10 hover:bg-primary/20"
            />

            <IconButton
              permission="quotation.create"
              icon="file"
              title="Copy"
              size="sm"
              onClick={onCopy}
              className="text-warning bg-warning/10 hover:bg-warning/20"
            />

            <Download.Icon
              type="quotation"
              id={quotationId}
              title="Download"
              size="sm"
              className="text-info bg-info/10 hover:bg-info/20"
            />

            <IconButton
              icon="print"
              title="Print"
              size="sm"
              loading={printLoading}
              onClick={onPrint}
              className="text-muted-foreground bg-muted-foreground/10 hover:bg-muted-foreground/20"
            />

            <IconButton
              permission="whatsapp.quotation"
              icon="whatsapp"
              title="Send to WhatsApp"
              className="text-success bg-success/10 hover:bg-success/20"
              size="sm"
              loading={whatsappLoading}
              onClick={onWhatsapp}
            />

            <IconButton
              permission="invoice.create"
              icon="convert"
              title="Convert to Invoice"
              size="sm"
              loading={convertLoading}
              onClick={onConvertToInvoice}
              className="text-warning bg-warning/10 hover:bg-warning/20"
            />
          </div>
          {/* Document details */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Quotation Number
              </p>

              <p className="text-sm font-medium">{quotationNumber}</p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Quotation Date
              </p>

              <DateTime value={quotationDate} className="text-sm font-medium" />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Last Updated
              </p>

              <DateTime value={lastUpdated} className="text-sm font-medium" />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                Mode
              </p>

              <p className="text-sm font-medium">{modeLabel(mode) || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotationOverview;
