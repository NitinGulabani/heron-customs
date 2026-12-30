import { PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";

import { ImporterFormModal } from "@/components/form";
import { PermissionActions, Toolbar, useAccess } from "@/components/toolkit";
import { Error } from "@/components/error";

import { useApi, useModal, usePagination, useSearch } from "@/hooks";
import { formatCountryCode } from "@/lib/formatter";
import { ImporterType } from "@/types/master";
import { UserRole } from "@/enums/user";
import { useUser } from "@/stores/user";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Importers" }];

const ImportersPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const { open, close, data: modal } = useModal<{ importer?: ImporterType }>();

  const {
    data: importers,
    isLoading,
    isError,
    status,
    meta: { total },
  } = useApi({
    endpoint: "importer.list",
    query: { ...searchQuery, ...paginationQuery },
    enabled: can("importer.view"),
  });

  const actions: EntityAction<ImporterType>[] = [
    {
      title: "Edit",
      key: "edit",
      permission: "importer.update",
      icon: "edit",
      onClick: (importer) => open({ importer }),
      className: "text-primary-dark",
      buttonProps: { size: "xs" },
    },
  ];

  const columns: ColumnType<ImporterType>[] = [
    { header: "Name", key: "name" },
    {
      header: "Country",
      key: "country",
      render: (_, row) => formatCountryCode(row.country),
    },
    ...(user?.role === UserRole.ADMIN
      ? [{ header: "Tax number", key: "taxNumber" as const }]
      : []),
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  if (!can("importer.view")) {
    return <Error status={403} />;
  }

  if (isError && !importers) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Importers" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => open({})}
          permission="importer.create"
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
          data={importers ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <ImporterFormModal open={modal !== null} data={modal?.importer} close={close} />
    </PageLayout>
  );
};

export default ImportersPage;
