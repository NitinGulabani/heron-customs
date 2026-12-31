import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { Modal } from "@/ui/modal";
import { ColumnType } from "@/ui/type";

import { Button } from "@/components/toolkit";
import { DeliveryStatus } from "@/enums/webhook";
import { useApi, useApiMutation, usePagination } from "@/hooks";
import { formatInZone } from "@/lib/formatter";
import { DeliveryLogType, WebhookType } from "@/types/webhook";

import { DeliveryStatusBadge } from "./last-delivery";

const REFRESH_EVERY = 2000;

/** Refreshes until every new message was tried. Later tries can take hours. */
const refreshWhileWaiting = (data: unknown): number | false => {
  const deliveries: DeliveryLogType[] = Array.isArray(data) ? data : [];
  const isWaiting = deliveries.some(
    ({ status, attempts }) => status === DeliveryStatus.PENDING && attempts === 0,
  );
  return isWaiting ? REFRESH_EVERY : false;
};

type DeliveryLogProps = { webhook: WebhookType; zone?: string };

const DeliveryLog = ({ webhook, zone }: DeliveryLogProps) => {
  const { query, handlePageChange } = usePagination();
  const { mutate: resend, isPending } = useApiMutation();
  const {
    data,
    isLoading,
    isError,
    meta: { total },
  } = useApi({
    endpoint: "webhook.deliveries",
    params: { id: webhook.id },
    query,
    refresh: refreshWhileWaiting,
  });

  const columns: ColumnType<DeliveryLogType>[] = [
    { header: "Event", key: "event" },
    { header: "Time", key: "createdAt", render: (_, row) => formatInZone(row.createdAt, zone) },
    { header: "Status", key: "status", render: (_, row) => <DeliveryStatusBadge delivery={row} /> },
    { header: "Attempts", key: "attempts" },
    {
      header: "Error",
      key: "lastError",
      render: (_, row) =>
        row.lastError ? (
          <span className="whitespace-normal break-words text-danger">{row.lastError}</span>
        ) : (
          "-"
        ),
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) =>
        webhook.isActive && row.status !== DeliveryStatus.PENDING ? (
          <Button
            label="Send again"
            icon="send"
            size="sm"
            variant="outline"
            permission="webhook.update"
            disabled={isPending}
            onClick={() => resend({ endpoint: "webhook.resend", params: { id: row.id } })}
          />
        ) : (
          "-"
        ),
    },
  ];

  return (
    <div className="space-y-3 pb-2">
      <p className="break-all text-sm font-medium">{webhook.url}</p>
      <p className="text-sm text-muted-foreground">
        {webhook.isActive
          ? "Sending again adds a new line. The partner gets the same event with the same id."
          : "This webhook is off. Turn it on to send a message again."}
      </p>
      <DataGrid
        loading={isLoading}
        error={isError}
        type={DataGridType.TABLE}
        server
        total={total}
        onPageChange={handlePageChange}
        data={data ?? []}
        columns={columns}
      />
    </div>
  );
};

type DeliveryLogModalProps = { webhook: WebhookType | null; zone?: string; close: () => void };

const DeliveryLogModal = ({ webhook, zone, close }: DeliveryLogModalProps) => (
  <Modal open={webhook !== null} onClose={close}>
    <Modal.Detail title="Deliveries" close={close} size="6xl">
      {webhook && <DeliveryLog webhook={webhook} zone={zone} />}
    </Modal.Detail>
  </Modal>
);

export { DeliveryLogModal };
