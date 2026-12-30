import { useState } from "react";

import { PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";

import {
  DeadlineMarkBadge,
  DeclarationStatusBadge,
  ExportList,
  ListFilters,
  NO_FILTERS,
  ReadingStatusBadge,
  refreshWhileReading,
  toExportFilters,
  toListQuery,
} from "@/components/declaration";
import { DeclarationUploadModal } from "@/components/form";
import { Button, PermissionActions } from "@/components/toolkit";
import { Error } from "@/components/error";

import { useApi, useApiMutation, useModal, usePagination, useRedirect } from "@/hooks";
import { formatDay, formatInZone } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { DeclarationFilters, DeclarationType } from "@/types/declaration";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Declarations" }];

const DeclarationsPage = () => {
  const { user } = useUser();
  const { redirect } = useRedirect();
  const { page, setPage, query, handlePageChange } = usePagination();
  const [filters, setFilters] = useState(NO_FILTERS);
  const { open, close, data: modal } = useModal<object>();

  const {
    data: declarations,
    isLoading,
    isError,
    status,
    meta: { total },
  } = useApi({
    endpoint: "declaration.list",
    query: { ...query, ...toListQuery(filters) },
    refresh: refreshWhileReading,
  });

  const { mutate: startExport, isPending: isStarting } = useApiMutation();

  const handleFilters = (next: DeclarationFilters) => {
    setFilters(next);
    setPage(1);
  };

  const actions: EntityAction<DeclarationType>[] = [
    {
      title: "View",
      key: "view",
      permission: "declaration.view",
      icon: "eye",
      onClick: (row) => redirect("declaration.view", { id: row.id }),
      className: "text-primary-dark",
      buttonProps: { size: "xs" },
    },
  ];

  const columns: ColumnType<DeclarationType>[] = [
    { header: "No.", key: "id" },
    {
      header: "State",
      key: "status",
      render: (_, row) => <DeclarationStatusBadge value={row.status} />,
    },
    { header: "Importer", key: "importer", render: (_, row) => row.importer.name },
    { header: "Port", key: "port", render: (_, row) => row.port.name },
    { header: "Arrival", key: "arrivalDate", render: (_, row) => formatDay(row.arrivalDate) },
    {
      header: "Deadline",
      key: "deadlineAt",
      render: (_, row) => (
        <span className="flex flex-wrap items-center gap-2">
          {formatInZone(row.deadlineAt, user?.organisation?.timezone)}
          <DeadlineMarkBadge value={row.mark} />
        </span>
      ),
    },
    {
      header: "Invoice reading",
      key: "readingStatus",
      render: (_, row) => <ReadingStatusBadge value={row.readingStatus} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  if (isError && !declarations) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Declarations" breadcrumb={breadCrumb}>
        <Button
          icon="csv"
          label="Export CSV"
          variant="outline"
          permission="export.create"
          loading={isStarting}
          onClick={() => startExport({ endpoint: "export.create", data: toExportFilters(filters) })}
        />
        <Button
          icon="upload"
          label="Upload invoice"
          permission="declaration.create"
          onClick={() => open({})}
        />
      </PageLayout.Header>

      <PageLayout.Content className="flex-col gap-4">
        <ListFilters value={filters} onChange={handleFilters} />
        <ExportList />
        <DataGrid
          loading={isLoading}
          error={isError}
          type={DataGridType.TABLE}
          server
          total={total}
          page={page}
          onPageChange={handlePageChange}
          data={declarations ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <DeclarationUploadModal open={modal !== null} close={close} />
    </PageLayout>
  );
};

export default DeclarationsPage;
