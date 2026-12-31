import { Badge, PageLayout, Section } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";
import { alert } from "@/ui/alert/service";

import { Error } from "@/components/error";
import { WebhookFormModal } from "@/components/form";
import { Button, PermissionActions, useAccess } from "@/components/toolkit";
import { DeliveryLogModal, LastDelivery } from "@/components/webhook";

import { useApi, useApiMutation, useCache, useModal } from "@/hooks";
import { useUser } from "@/stores/user";
import { WebhookType } from "@/types/webhook";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Webhooks" }];

const WebhooksPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const { invalidate } = useCache();
  const { open, close, isOpen } = useModal();
  const log = useModal<WebhookType>();
  const { mutate: change, isPending } = useApiMutation();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "webhook.list",
    enabled: can("webhook.view"),
  });

  const handleRemove = async ({ id, url }: WebhookType) => {
    const confirmed = await alert.confirm({
      message: `Delete the webhook to ${url}? Messages that are still waiting are not sent.`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (confirmed) {
      change({ endpoint: "webhook.remove", params: { id } });
    }
  };

  const closeLog = () => {
    log.close();
    invalidate("webhook.list"); // a message sent again is now the last one
  };

  const actionsFor = ({ id, isActive }: WebhookType): EntityAction<WebhookType>[] => [
    {
      title: "Deliveries",
      key: "deliveries",
      permission: "webhook.view",
      icon: "clock",
      onClick: (row) => log.open(row),
    },
    {
      title: isActive ? "Turn off" : "Turn on",
      key: "status",
      permission: "webhook.update",
      icon: isActive ? "eyeOff" : "eye",
      disabled: isPending,
      onClick: () =>
        change({ endpoint: "webhook.status", params: { id }, data: { isActive: !isActive } }),
    },
    {
      title: "Delete",
      key: "trash",
      permission: "webhook.remove",
      icon: "trash",
      className: "text-danger",
      disabled: isPending,
      onClick: handleRemove,
    },
  ];

  const columns: ColumnType<WebhookType>[] = [
    { header: "URL", key: "url", render: (_, row) => <span className="break-all">{row.url}</span> },
    {
      header: "Events",
      key: "events",
      render: (_, row) => (
        <>
          {row.events.map((event) => (
            <div key={event}>{event}</div>
          ))}
        </>
      ),
    },
    {
      header: "State",
      key: "isActive",
      render: (_, row) => (
        <Badge label={row.isActive ? "On" : "Off"} variant={row.isActive ? "success" : "default"} />
      ),
    },
    {
      header: "Last message",
      key: "lastDelivery",
      render: (_, row) => <LastDelivery delivery={row.lastDelivery} zone={user?.timezone} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actionsFor(row)} />,
    },
  ];

  if (!can("webhook.view")) {
    return <Error status={403} />;
  }

  if (isError && !data) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Webhooks" breadcrumb={breadCrumb}>
        <Button icon="add" label="Add" permission="webhook.create" onClick={() => open()} />
      </PageLayout.Header>

      <PageLayout.Content className="flex-col gap-4">
        <Section title="Webhooks">
          <p className="text-sm text-muted-foreground">
            Heron sends a signed message to these URLs when a declaration changes. A message that
            fails is tried again for about 22 hours. The{" "}
            <a className="underline" href="/api/v1/openapi.json" target="_blank" rel="noreferrer">
              OpenAPI description
            </a>{" "}
            explains the messages and how to check the signature.
          </p>
          <DataGrid
            loading={isLoading}
            error={isError}
            type={DataGridType.TABLE}
            pagination={false}
            data={data ?? []}
            columns={columns}
          />
        </Section>
      </PageLayout.Content>

      <WebhookFormModal open={isOpen} close={close} />
      <DeliveryLogModal webhook={log.data} zone={user?.timezone} close={closeLog} />
    </PageLayout>
  );
};

export default WebhooksPage;
