"use client";

import { PageLayout, Badge } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { Switch } from "@/ui/input";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { BranchType } from "@/types/branch";
import { DateTime, PermissionActions, Toolbar, Error } from "@/components/toolkit";

import {
  useApi,
  useApiMutation,
  useRedirect,
  useSearch,
  usePagination,
} from "@/hooks";
import { alert } from "@/ui/alert/service";
import { useUser } from "@/stores/user";

const breadCrumb = [
  {
    label: "Home",
    href: "user",
  },
  {
    label: "Branches",
  },
];

const BranchPage = () => {
  const { redirect } = useRedirect();
  const {
    user: { companyId },
  } = useUser();
  /*
  |--------------------------------------------------------------------------
  | Search
  |--------------------------------------------------------------------------
  */

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  /*
  |--------------------------------------------------------------------------
  | Mutations
  |--------------------------------------------------------------------------
  */

  const { mutate: updateStatus, isPending: statusPending } = useApiMutation({
    successMessage: false,
  });

  const { mutate: updateCurrent, isPending: currentPending } = useApiMutation({
    successMessage: false,
  });

  const { mutate: updateMain, isPending: mainPending } = useApiMutation({
    successMessage: false,
  });

  const { mutate: remove, isPending: removePending } = useApiMutation();

  /*
  |--------------------------------------------------------------------------
  | Branch List
  |--------------------------------------------------------------------------
  */

  const branchQuery = useApi({
    endpoint: "branch.list",
    query: { companyId, ...paginationQuery },
    enabled: !hasSearch,
  });

  const branchSearchQuery = useApi({
    endpoint: "branch.search",
    query: { ...searchQuery, companyId, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? branchSearchQuery : branchQuery;

  const {
    data: branches,
    isLoading,
    isError,
    status,
    code,
    action,
    meta: { total },
  } = activeQuery;

  /*
  |--------------------------------------------------------------------------
  | Status
  |--------------------------------------------------------------------------
  */

  const handleStatus = (branch: BranchType, isActive: boolean) => {
    updateStatus({
      endpoint: "branch.status",
      params: {
        id: String(branch.id),
      },
      data: {
        isActive,
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Current Branch
  |--------------------------------------------------------------------------
  */

  const handleCurrent = (branch: BranchType, isCurrent: boolean) => {
    if (!isCurrent) {
      return;
    }

    updateCurrent({
      endpoint: "branch.switch",
      params: {
        id: String(branch.id),
      },
      data: {
        isCurrent: true,
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Main Branch
  |--------------------------------------------------------------------------
  */

  const handleMain = (branch: BranchType, isMain: boolean) => {
    if (!isMain) {
      return;
    }

    updateMain({
      endpoint: "branch.main",
      params: {
        id: String(branch.id),
      },
      data: {
        isMain: true,
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Delete
  |--------------------------------------------------------------------------
  */

  const handleDelete = async (branch: BranchType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${branch.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "branch.remove",
      params: {
        id: String(branch.id),
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Actions
  |--------------------------------------------------------------------------
  */

  const actions: EntityAction<BranchType>[] = [
    {
      title: "View",
      key: "view",
      permission: "branch.view",
      icon: "eye",
      onClick: (row) => redirect("branch.view", { id: row?.id }),
      className: "text-info",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Edit",
      key: "edit",
      permission: "branch.update",
      icon: "edit",
      onClick: (row) => redirect("branch.edit", { id: row?.id }),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "branch.remove",
      icon: "trash",
      onClick: handleDelete,
      className: "text-danger",
      buttonProps: {
        size: "xs",
        disabled: removePending,
      },
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | Columns
  |--------------------------------------------------------------------------
  */

  const columns: ColumnType<BranchType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },

    {
      header: "Name",
      key: "name",
      render: (value, row) => (
        <span>
          {value} {row.isMain ? "(Main)" : ""}
        </span>
      ),
    },

    {
      header: "Current",
      key: "isCurrent",
      render: (_, row) => (
        <Switch
          value={row.isCurrent}
          disabled={currentPending || row.isCurrent}
          onChange={(isCurrent) => handleCurrent(row, isCurrent)}
        />
      ),
    },

    {
      header: "Active",
      key: "isActive",
      render: (_, row) => (
        <Switch
          value={row.isActive}
          disabled={statusPending || row.isCurrent}
          onChange={(isActive) => handleStatus(row, isActive)}
        />
      ),
    },

    {
      header: "Company",
      key: "company",
      render: (_, row) => (
        <Badge label={String(row.company?.name ?? "-")} variant="contrast" />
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

  /*
  |--------------------------------------------------------------------------
  | Error
  |--------------------------------------------------------------------------
  */

  

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <Error
      permission="branch.view"
      module="branch"
      status={isError ? status : undefined}
      code={code}
      action={action}
    >
      <PageLayout>
      <PageLayout.Header title="Branches" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => redirect("branch.create")}
          permission="branch.create"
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
          data={branches ?? []}
          columns={columns}
          getRowClassName={(row) =>
            row.isCurrent ? "bg-primary/10 hover:bg-primary/15" : undefined
          }
        />
      </PageLayout.Content>
    </PageLayout>
    </Error>
  );
};

export default BranchPage;
