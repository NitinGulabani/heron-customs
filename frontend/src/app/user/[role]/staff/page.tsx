"use client";

import { PageLayout, Badge } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { StaffType } from "@/types/staff";
import { StaffFormModal } from "@/components/form";
import { DateTime, PermissionActions, Phone, Toolbar } from "@/components/toolkit";

import { useApi, useApiMutation, useModal, useSearch, usePagination } from "@/hooks";
import { StaffDetailModal } from "@/components/view";

import { capitalize } from "@/lib/formatter";
import { alert } from "@/ui/alert/service";

import { Error } from "@/components/error";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Staff" }];

const StaffPage = () => {
  const { CREATE, UPDATE } = FormAction;

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const {
    open: openDetailModal,
    close: closeDetailModal,
    data: detailModalData,
  } = useModal<StaffType>();

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    action: FormAction;
    staff?: StaffType;
  }>();

  /* -------------------------------------------------------------------------- */
  /*                                Mutations                                   */
  /* -------------------------------------------------------------------------- */

  const { mutate: remove, isPending: removePending } = useApiMutation();

  /* -------------------------------------------------------------------------- */
  /*                                  Queries                                   */
  /* -------------------------------------------------------------------------- */

  const staffQuery = useApi({
    endpoint: "staff.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const staffSearchQuery = useApi({
    endpoint: "staff.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? staffSearchQuery : staffQuery;

  const {
    data: staff,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;


  /* -------------------------------------------------------------------------- */
  /*                                  Handlers                                  */
  /* -------------------------------------------------------------------------- */

  const handleStaffModal = (action: FormAction, staff?: StaffType) => {
    openModal({
      action,
      staff,
    });
  };

  const handleDelete = async (row: StaffType) => {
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
      endpoint: "staff.remove",
      params: {
        id: String(row.id),
      },
    });
  };

  /* -------------------------------------------------------------------------- */
  /*                                  Actions                                   */
  /* -------------------------------------------------------------------------- */

  const actions: EntityAction<StaffType>[] = [
    {
      title: "View",
      key: "view",
      permission: "staff.view",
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
      permission: "staff.update",
      icon: "edit",
      onClick: (row) => handleStaffModal(UPDATE, row),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "staff.remove",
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

  const columns: ColumnType<StaffType>[] = [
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
      header: "Phone",
      key: "phone",
      render: (value) => <Phone value={value} />,
    },
    {
      header: "Email",
      key: "email",
    },
    {
      header: "Job Role",
      key: "jobRole",
      render: (value) => (
        <Badge
          label={
            typeof value === "object" && value !== null
              ? String(value.name ?? "-")
              : String(value ?? "-")
          }
          variant="primary"
        />
      ),
    },
    {
      header: "Status",
      key: "status",
      render: (value) => (
        <Badge label={capitalize(String(value ?? ""))} variant="contrast" />
      ),
    },
    {
      header: "Last Login",
      key: "lastLoginAt",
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
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                   Error                                    */
  /* -------------------------------------------------------------------------- */

  if (isError && !staff) {
    return <Error status={status} />;
  }

  /* -------------------------------------------------------------------------- */
  /*                                  Render                                    */
  /* -------------------------------------------------------------------------- */

  return (
    <PageLayout>
      <PageLayout.Header title="Staff" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => handleStaffModal(CREATE)}
          permission="staff.create"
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
          data={staff ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <StaffFormModal
        open={modalData !== null}
        action={modalData?.action ?? CREATE}
        data={modalData?.staff}
        close={closeModal}
      />
      <StaffDetailModal
        open={detailModalData !== null}
        data={detailModalData}
        close={closeDetailModal}
      />
    </PageLayout>
  );
};

export default StaffPage;
