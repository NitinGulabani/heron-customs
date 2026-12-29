
import { PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";

import { DateTime, Toolbar, useAccess } from "@/components/toolkit";
import DataGridActions from "@/ui/datagrid/actions";

import { useApi, useApiMutation, usePagination, useSearch } from "@/hooks";

import { alert } from "@/ui/alert/service";
import { Error } from "@/components/error";

type SessionRow = {
  id: number;
  tokenHash: string;
  userId: number;
  expiresAt: string;
  createdAt: string;
};

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Sessions" }];

const SessionsPage = () => {
  const { search, setSearch } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const { can } = useAccess();

  const { mutate: remove, isPending: removePending } = useApiMutation();

  const sessionQuery = useApi({
    endpoint: "session.list",
    query: paginationQuery,
  });

  const {
    data: sessions,
    isLoading,
    isError,
    status,
    meta: { total },
  } = sessionQuery;

  const rows: SessionRow[] = (sessions ?? [])
    .map((session: Omit<SessionRow, "id">, index: number) => ({
      ...session,
      id: index + 1,
    }))
    .filter((session: SessionRow) => {
      const term = search.trim().toLowerCase();

      if (!term) {
        return true;
      }

      return session.tokenHash.toLowerCase().includes(term);
    });

  const handleDelete = async (row: SessionRow) => {
    const confirmed = await alert.confirm({
      message: "Are you sure you want to remove this session?",
      type: "warning",
      confirmLabel: "Remove",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "session.remove",
      params: {
        tokenHash: row.tokenHash,
      },
    });
  };

  const actions: EntityAction<SessionRow>[] = [
    {
      title: "Remove",
      key: "trash",
      permission: "session.remove",
      icon: "trash",
      onClick: handleDelete,
      className: "text-danger",
      buttonProps: {
        size: "xs",
        disabled: removePending,
      },
    },
  ];

  const columns: ColumnType<SessionRow>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Token Hash",
      key: "tokenHash",
    },
    {
      header: "Expires At",
      key: "expiresAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Created At",
      key: "createdAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => (
        <DataGridActions
          row={row}
          actions={actions.filter((action) => can(action.permission))}
        />
      ),
    },
  ];

  if (isError && !sessions) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Sessions" breadcrumb={breadCrumb}>
        <Toolbar search={search} onSearch={setSearch} />
      </PageLayout.Header>

      <PageLayout.Content>
        <DataGrid
          loading={isLoading}
          error={isError}
          type={DataGridType.TABLE}
          server
          total={total}
          onPageChange={handlePageChange}
          data={rows}
          columns={columns}
        />
      </PageLayout.Content>
    </PageLayout>
  );
};

export default SessionsPage;
