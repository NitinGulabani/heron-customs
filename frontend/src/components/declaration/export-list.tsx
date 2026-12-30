import { useState } from "react";

import { Badge, Section } from "@/ui";

import { Button } from "@/components/toolkit";
import { ExportStatus } from "@/enums/export";
import { useApi, useToast } from "@/hooks";
import { formatDay, formatInZone, titleCase } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { request } from "@/system/api";
import { ExportFiltersType, ExportType } from "@/types/export";

const REFRESH_EVERY = 2000;

const isUnfinished = ({ status }: ExportType) =>
  status === ExportStatus.PENDING || status === ExportStatus.PROCESSING;

const refreshWhileBuilding = (data: unknown): number | false =>
  Array.isArray(data) && data.some(isUnfinished) ? REFRESH_EVERY : false;

const badges = {
  [ExportStatus.PENDING]: { label: "Waiting", variant: "default" },
  [ExportStatus.PROCESSING]: { label: "Preparing", variant: "info" },
  [ExportStatus.DONE]: { label: "Ready", variant: "success" },
  [ExportStatus.FAILED]: { label: "Failed", variant: "error" },
} as const;

type Options = Record<"importers" | "ports" | "brokers", { id: number; name: string }[]>;

const describeFilters = (filters: ExportFiltersType, options: Options | null) => {
  const nameOf = (list: keyof Options, id?: number) =>
    id && (options?.[list].find((item) => item.id === id)?.name ?? `No. ${id}`);
  const parts = [
    filters.status && titleCase(filters.status),
    nameOf("brokers", filters.brokerId),
    nameOf("importers", filters.importerId),
    nameOf("ports", filters.portId),
    filters.arrivalFrom && `arrival from ${formatDay(filters.arrivalFrom)}`,
    filters.arrivalTo && `arrival to ${formatDay(filters.arrivalTo)}`,
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : "All declarations";
};

/** The file needs the sign-in token, so it is fetched first and then saved. */
const saveFile = async ({ id, createdAt }: ExportType) => {
  const file = await request<Blob>({
    endpoint: "export.file",
    params: { id },
    config: { responseType: "blob" },
  });
  if (!(file instanceof Blob)) throw new Error("The answer is not a file");

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `declarations-${createdAt.slice(0, 10)}-${id}.csv`;
  link.click();
  // The browser needs the address until it has started saving
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** The last exports of this user, and whether they are ready. */
const ExportList = () => {
  const { user } = useUser();
  const { showMessage } = useToast();
  const [savingId, setSavingId] = useState<number | null>(null);
  const { data } = useApi({ endpoint: "export.list", refresh: refreshWhileBuilding });
  const { data: options } = useApi({ endpoint: "declaration.filters" });

  const exports: ExportType[] = data ?? [];
  if (!exports.length) return null;

  const handleDownload = async (item: ExportType) => {
    setSavingId(item.id);
    try {
      await saveFile(item);
    } catch {
      showMessage(undefined, "error", "Error", "The file could not be downloaded. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Section title="Your exports">
      <ul className="divide-y divide-border text-sm">
        {exports.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3 py-2">
            <Badge {...badges[item.status]} />
            <span className="min-w-0 flex-1">
              {describeFilters(item.filters, options)}
              <span className="block text-muted-foreground">
                {formatInZone(item.createdAt, user?.timezone)}
                {item.status !== ExportStatus.PENDING && `, ${item.rowCount.toLocaleString("en-GB")} rows`}
                {item.status === ExportStatus.FAILED && ". Please export again."}
              </span>
            </span>
            {item.status === ExportStatus.DONE && (
              <Button
                label="Download"
                icon="download"
                size="sm"
                variant="outline"
                permission="export.view"
                loading={savingId === item.id}
                onClick={() => handleDownload(item)}
              />
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
};

export { ExportList };
