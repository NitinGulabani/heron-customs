
import { PageLayout, Badge } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { Switch } from "@/ui/input";
import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { UserType } from "@/types/user";
import { UserFormModal } from "@/components/form";
import { DateTime, PermissionActions, Toolbar } from "@/components/toolkit";

import {
  useApi,
  useApiMutation,
  useModal,
  useSearch,
  usePagination,
} from "@/hooks";

import { alert } from "@/ui/alert/service";
import { Error } from "@/components/error";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Users" }];

const UsersPage = () => {
  const { CREATE, UPDATE } = FormAction;

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    action: FormAction;
    user?: UserType;
  }>();

  const { mutate: remove, isPending: removePending } = useApiMutation();
  const { mutate: updateStatus, isPending: statusPending } = useApiMutation();

  const userQuery = useApi({
    endpoint: "user.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const userSearchQuery = useApi({
    endpoint: "user.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? userSearchQuery : userQuery;

  const {
    data: users,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;

  const handleUserModal = (action: FormAction, user?: UserType) => {
    openModal({
      action,
      user,
    });
  };

  const handleDelete = async (row: UserType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${row.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "user.remove",
      params: {
        id: String(row.id),
      },
    });
  };

  const handleStatus = (row: UserType, isActive: boolean) => {
    updateStatus({
      endpoint: "user.status",
      params: {
        id: String(row.id),
      },
      data: {
        isActive,
      },
    });
  };

  const actions: EntityAction<UserType>[] = [
    {
      title: "Edit",
      key: "edit",
      permission: "user.update",
      icon: "edit",
      onClick: (row) => handleUserModal(UPDATE, row),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "user.remove",
      icon: "trash",
      onClick: handleDelete,
      className: "text-danger",
      buttonProps: {
        size: "xs",
        disabled: removePending,
      },
    },
  ];

  const columns: ColumnType<UserType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Name",
      key: "name",
    },
    {
      header: "Email",
      key: "email",
    },
    {
      header: "Role",
      key: "role",
      render: (value) => (
        <Badge label={String(value ?? "-")} variant="primary" />
      ),
    },
    {
      header: "Timezone",
      key: "timezone",
    },
    {
      header: "Active",
      key: "isActive",
      render: (_, row) => (
        <Switch
          value={row.isActive}
          disabled={statusPending}
          onChange={(isActive) => handleStatus(row, isActive)}
        />
      ),
    },
    {
      header: "Created At",
      key: "createdAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  if (isError && !users) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Users" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => handleUserModal(CREATE)}
          permission="user.create"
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
          data={users ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <UserFormModal
        open={modalData !== null}
        action={modalData?.action ?? CREATE}
        data={modalData?.user}
        close={closeModal}
      />
    </PageLayout>
  );
};

export default UsersPage;
