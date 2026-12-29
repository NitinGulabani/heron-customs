"use client";

import { PageLayout, Badge } from "@/ui";

import DataGrid from "@/ui/datagrid";
import { Switch } from "@/ui/input";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";

import { FormAction } from "@/enums/module";

import { JobRoleType } from "@/types/role-permission";

import { JobRoleFormModal } from "@/components/form";

import { DateTime, Description, PermissionActions, Toolbar } from "@/components/toolkit";

import { useApi, useApiMutation, useModal, useSearch, usePagination } from "@/hooks";
import { JobRoleDetailModal } from "@/components/view";

import { alert } from "@/ui/alert/service";

import { Error } from "@/components/error";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Job Roles" }];

const JobRolePage = () => {
  const { CREATE, UPDATE } = FormAction;

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const {
    open: openDetailModal,
    close: closeDetailModal,
    data: detailModalData,
  } = useModal<JobRoleType>();

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    action: FormAction;
    jobRole?: JobRoleType;
  }>();

  /* -------------------------------------------------------------------------- */
  /*                                  Mutations                                 */
  /* -------------------------------------------------------------------------- */

  const { mutate: updateStatus, isPending: statusPending } = useApiMutation({
    successMessage: false,
  });

  const { mutate: remove, isPending: removePending } = useApiMutation();

  /* -------------------------------------------------------------------------- */
  /*                                   Queries                                  */
  /* -------------------------------------------------------------------------- */

  const jobRoleQuery = useApi({
    endpoint: "jobRole.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const jobRoleSearchQuery = useApi({
    endpoint: "jobRole.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? jobRoleSearchQuery : jobRoleQuery;

  const {
    data: jobRoles,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;


  /* -------------------------------------------------------------------------- */
  /*                                  Handlers                                  */
  /* -------------------------------------------------------------------------- */

  const handleJobRoleModal = (action: FormAction, jobRole?: JobRoleType) => {
    openModal({
      action,
      jobRole,
    });
  };

  const handleStatus = (jobRole: JobRoleType, isActive: boolean) => {
    updateStatus({
      endpoint: "jobRole.status",
      params: {
        id: String(jobRole.id),
      },
      data: {
        isActive,
      },
    });
  };

  const handleDelete = async (jobRole: JobRoleType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${jobRole.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "jobRole.remove",
      params: {
        id: String(jobRole.id),
      },
    });
  };

  /* -------------------------------------------------------------------------- */
  /*                                   Actions                                  */
  /* -------------------------------------------------------------------------- */

  const actions: EntityAction<JobRoleType>[] = [
    {
      title: "View",
      key: "view",
      permission: "jobRole.view",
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
      permission: "jobRole.update",
      icon: "edit",
      onClick: (row) => handleJobRoleModal(UPDATE, row),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "jobRole.remove",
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
  /*                                   Columns                                  */
  /* -------------------------------------------------------------------------- */

  const columns: ColumnType<JobRoleType>[] = [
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
      render: (value) => (
        <Badge label={String(value ?? "")} variant="contrast" />
      ),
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
  /*                                    Error                                   */
  /* -------------------------------------------------------------------------- */

  if (isError && !jobRoles) {
    return <Error status={status} />;
  }

  /* -------------------------------------------------------------------------- */
  /*                                   Render                                   */
  /* -------------------------------------------------------------------------- */

  return (
    <PageLayout>
      <PageLayout.Header title="Job Roles" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => handleJobRoleModal(CREATE)}
          permission="jobRole.create"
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
          data={jobRoles ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <JobRoleFormModal
        open={modalData !== null}
        action={modalData?.action ?? CREATE}
        data={modalData?.jobRole}
        close={closeModal}
      />
      <JobRoleDetailModal
        open={detailModalData !== null}
        data={detailModalData}
        close={closeDetailModal}
      />
    </PageLayout>
  );
};

export default JobRolePage;
