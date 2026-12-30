import { Badge, PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";

import { PortFormModal } from "@/components/form";
import { Button, PermissionActions, useAccess } from "@/components/toolkit";
import { Error } from "@/components/error";

import { useApi, useModal, usePagination } from "@/hooks";
import { PortType } from "@/types/master";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Ports" }];

const PortsPage = () => {
  const { can } = useAccess();
  const { query, handlePageChange } = usePagination();
  const { open, close, data: modal } = useModal<{ port?: PortType }>();

  const {
    data: ports,
    isLoading,
    isError,
    status,
    meta: { total },
  } = useApi({ endpoint: "port.list", query, enabled: can("port.view") });

  const actions: EntityAction<PortType>[] = [
    {
      title: "Edit",
      key: "edit",
      permission: "port.update",
      icon: "edit",
      onClick: (port) => open({ port }),
      className: "text-primary-dark",
      buttonProps: { size: "xs" },
    },
  ];

  const columns: ColumnType<PortType>[] = [
    { header: "Name", key: "name" },
    { header: "Timezone", key: "timezone" },
    { header: "Daily cut-off (port time)", key: "cutOffTime" },
    {
      header: "Status",
      key: "isActive",
      render: (_, row) => (
        <Badge
          label={row.isActive ? "Active" : "Off"}
          variant={row.isActive ? "success" : "default"}
        />
      ),
    },
    ...(can("port.update")
      ? [
          {
            header: "Actions",
            key: "id" as const,
            render: (_: unknown, row: PortType) => (
              <PermissionActions row={row} actions={actions} />
            ),
          },
        ]
      : []),
  ];

  if (!can("port.view")) {
    return <Error status={403} />;
  }

  if (isError && !ports) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Ports" breadcrumb={breadCrumb}>
        <Button
          icon="add"
          label="Add"
          permission="port.create"
          onClick={() => open({})}
        />
      </PageLayout.Header>

      <PageLayout.Content>
        <DataGrid
          loading={isLoading}
          error={isError}
          type={DataGridType.TABLE}
          server
          total={total}
          onPageChange={handlePageChange}
          data={ports ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <PortFormModal open={modal !== null} data={modal?.port} close={close} />
    </PageLayout>
  );
};

export default PortsPage;
