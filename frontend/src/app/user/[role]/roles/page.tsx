"use client";

import { PageLayout, Badge } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { Switch } from "@/ui/input";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { RoleType } from "@/types/role-permission";
import { RoleFormModal } from "@/components/form";
import { DateTime, Description, PermissionActions, Toolbar } from "@/components/toolkit";

import { useApi, useApiMutation, useModal, useSearch, usePagination } from "@/hooks";
import { RoleDetailModal } from "@/components/view";
import { alert } from "@/ui/alert/service";

import { Error } from "@/components/error";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Roles" }];

const RolePage = () => {
  const { CREATE, UPDATE } = FormAction;

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const {
    open: openDetailModal,
    close: closeDetailModal,
    data: detailModalData,
  } = useModal<RoleType>();

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    action: FormAction;
    role?: RoleType;
  }>();

  /* -------------------------------------------------------------------------- */
  /*                                Mutations                                   */
  /* -------------------------------------------------------------------------- */

  const { mutate: updateStatus, isPending: statusPending } = useApiMutation({
    successMessage: false,
  });

  const { mutate: remove, isPending: removePending } = useApiMutation();

  /* -------------------------------------------------------------------------- */
  /*                                  Queries                                   */
  /* -------------------------------------------------------------------------- */

  const roleQuery = useApi({
    endpoint: "role.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const roleSearchQuery = useApi({
    endpoint: "role.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? roleSearchQuery : roleQuery;

  const {
    data: roles,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;


  /* -------------------------------------------------------------------------- */
  /*                                  Handlers                                  */
  /* -------------------------------------------------------------------------- */

  const handleRoleModal = (action: FormAction, role?: RoleType) => {
    openModal({
      action,
      role,
    });
  };

  const handleStatus = (role: RoleType, isActive: boolean) => {
    updateStatus({
      endpoint: "role.status",
      params: {
        id: String(role.id),
      },
      data: {
        isActive,
      },
    });
  };

  const handleDelete = async (role: RoleType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${role.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "role.remove",
      params: {
        id: String(role.id),
      },
    });
  };

  /* -------------------------------------------------------------------------- */
  /*                                  Actions                                   */
  /* -------------------------------------------------------------------------- */

  const actions: EntityAction<RoleType>[] = [
    {
      title: "View",
      key: "view",
      permission: "role.view",
      icon: "eye",
      onClick: (row) => openDetailModal(row),
      className: "text-info",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Edit",
      key: "edit",
      permission: "role.update",
      icon: "edit",
      onClick: (row) => handleRoleModal(UPDATE, row),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "role.remove",
      icon: "trash",
      onClick: handleDelete,
      className: "text-danger",
      buttonProps: {
        size: "xs",
        disabled: removePending,
      },
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                  Columns                                   */
  /* -------------------------------------------------------------------------- */

  const columns: ColumnType<RoleType>[] = [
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
      header: "Key",
      key: "key",
      render: (value) => <Badge label={String(value ?? "")} variant="contrast" />,
    },
    {
      header: "Active",
      key: "isActive",
      render: (_, row) => <Switch value={row.isActive} disabled={statusPending} onChange={(isActive) => handleStatus(row, isActive)} />,
    },
    {
      header: "Description",
      key: "description",
      render: (value) => (
        <Description value={value} readMore maxLength={30} lineClamp={0} />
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

  /* -------------------------------------------------------------------------- */
  /*                                   Error                                    */
  /* -------------------------------------------------------------------------- */

  if (isError && !roles) {
    return <Error status={status} />;
  }

  /* -------------------------------------------------------------------------- */
  /*                                  Render                                    */
  /* -------------------------------------------------------------------------- */

  return (
    <PageLayout>
      <PageLayout.Header title="Roles" breadcrumb={breadCrumb}>
        <Toolbar search={search} onSearch={setSearch} onCreate={() => handleRoleModal(CREATE)} permission="role.create" />
      </PageLayout.Header>

      <PageLayout.Content>
        <DataGrid loading={isLoading} error={isError} type={DataGridType.TABLE} total={total} server onPageChange={handlePageChange} data={roles ?? []} columns={columns} />
      </PageLayout.Content>

      <RoleFormModal open={modalData !== null} action={modalData?.action ?? CREATE} data={modalData?.role} close={closeModal} />
      <RoleDetailModal
        open={detailModalData !== null}
        data={detailModalData}
        close={closeDetailModal}
      />
    </PageLayout>
  );
};

export default RolePage;
