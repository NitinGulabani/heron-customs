import { Badge, PageLayout, Section } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";
import { alert } from "@/ui/alert/service";

import { Error } from "@/components/error";
import { ApiKeyFormModal } from "@/components/form";
import { Button, PermissionActions, useAccess } from "@/components/toolkit";

import { ApiAccess } from "@/enums/api-key";
import { useApi, useApiMutation, useModal } from "@/hooks";
import { formatInZone } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { ApiKeyType } from "@/types/api-key";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "API Keys" }];

const ApiKeysPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const { open, close, isOpen } = useModal();
  const { mutate: revoke, isPending: revoking } = useApiMutation();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "apiKey.list",
    enabled: can("apiKey.view"),
  });

  const handleRevoke = async (apiKey: ApiKeyType) => {
    const confirmed = await alert.confirm({
      message: `Revoke the key "${apiKey.name}"? The partner loses access at once, and this cannot be undone.`,
      type: "warning",
      confirmLabel: "Revoke",
      cancelLabel: "Cancel",
    });

    if (confirmed) {
      revoke({ endpoint: "apiKey.revoke", params: { id: apiKey.id } });
    }
  };

  const actions: EntityAction<ApiKeyType>[] = [
    {
      title: "Revoke",
      key: "revoke",
      permission: "apiKey.revoke",
      icon: "ban",
      onClick: handleRevoke,
      className: "text-danger",
      buttonProps: { size: "xs", disabled: revoking },
    },
  ];

  const columns: ColumnType<ApiKeyType>[] = [
    { header: "Name", key: "name" },
    { header: "Key", key: "prefix", render: (_, row) => <code>{row.prefix}...</code> },
    {
      header: "Access",
      key: "access",
      render: (_, row) => (row.access === ApiAccess.READ_WRITE ? "Read-write" : "Read-only"),
    },
    {
      header: "Created",
      key: "createdAt",
      render: (_, row) => formatInZone(row.createdAt, user?.timezone),
    },
    {
      header: "State",
      key: "revokedAt",
      render: (_, row) =>
        row.revokedAt ? (
          <span className="flex flex-wrap items-center gap-2">
            <Badge label="Revoked" variant="error" />
            {formatInZone(row.revokedAt, user?.timezone)}
          </span>
        ) : (
          <Badge label="Active" variant="success" />
        ),
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) =>
        row.revokedAt ? "-" : <PermissionActions row={row} actions={actions} />,
    },
  ];

  if (!can("apiKey.view")) {
    return <Error status={403} />;
  }

  if (isError && !data) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="API Keys" breadcrumb={breadCrumb}>
        <Button icon="add" label="Add" permission="apiKey.create" onClick={() => open()} />
      </PageLayout.Header>

      <PageLayout.Content className="flex-col gap-4">
        <Section title="Keys">
          <p className="text-sm text-muted-foreground">
            Partner systems use a key to read and create declarations. Give each partner its own
            key, so that the history shows who made a change. The{" "}
            <a className="underline" href="/api/v1/openapi.json" target="_blank" rel="noreferrer">
              OpenAPI description
            </a>{" "}
            explains what they can do.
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

      <ApiKeyFormModal open={isOpen} close={close} />
    </PageLayout>
  );
};

export default ApiKeysPage;
