"use client";

import { PageLayout, Image } from "@/ui";
import { DataGrid } from "@/ui/dynamic";
import { Switch } from "@/ui/input";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { CompanyType } from "@/types/company";
import { CompanyFormModal } from "@/components/form";
import { DateTime, PermissionActions, Toolbar } from "@/components/toolkit";

import {
  useApi,
  useApiMutation,
  useModal,
  useRedirect,
  useSearch,
  usePagination,
} from "@/hooks";

import { alert } from "@/ui/alert/service";
import { Error } from "@/components/error";
import { CompanyDetailModal } from "@/components/view";

const breadCrumb = [
  {
    label: "Home",
    href: "user",
  },
  {
    label: "Companies",
  },
];

const CompanyPage = () => {
  const { CREATE, UPDATE } = FormAction;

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
  | Form Modal
  |--------------------------------------------------------------------------
  */

  const {
    open: openFormModal,
    close: closeFormModal,
    data: formModalData,
  } = useModal();

  /*
  |--------------------------------------------------------------------------
  | Detail Modal
  |--------------------------------------------------------------------------
  */

  const {
    open: openDetailModal,
    close: closeDetailModal,
    data: detailModalData,
  } = useModal();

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

  const { mutate: remove, isPending: removePending } = useApiMutation();

  /*
  |--------------------------------------------------------------------------
  | Company List
  |--------------------------------------------------------------------------
  */

  const companyQuery = useApi({
    endpoint: "company.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const companySearchQuery = useApi({
    endpoint: "company.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? companySearchQuery : companyQuery;

  const {
    data: companies,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;


  /*
  |--------------------------------------------------------------------------
  | Form Modal
  |--------------------------------------------------------------------------
  */

  const handleCompanyModal = (action: FormAction, company?: CompanyType) => {
    openFormModal({
      action,
      company,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Detail Modal
  |--------------------------------------------------------------------------
  */

  const handleCompanyView = (company: CompanyType) => {
    openDetailModal(company);
  };

  /*
  |--------------------------------------------------------------------------
  | Status
  |--------------------------------------------------------------------------
  */

  const handleStatus = (company: CompanyType, isActive: boolean) => {
    updateStatus({
      endpoint: "company.status",
      params: {
        id: String(company.id),
      },
      data: {
        isActive,
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Current Company
  |--------------------------------------------------------------------------
  */

  const handleCurrent = (company: CompanyType, isCurrent: boolean) => {
    if (!isCurrent) {
      return;
    }

    updateCurrent({
      endpoint: "company.switch",
      params: {
        id: String(company.id),
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Delete
  |--------------------------------------------------------------------------
  */

  const handleDelete = async (company: CompanyType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${company.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "company.remove",
      params: {
        id: String(company.id),
      },
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Actions
  |--------------------------------------------------------------------------
  */

  const actions: EntityAction<CompanyType>[] = [
    {
      title: "View",
      key: "view",
      icon: "eye",
      onClick: handleCompanyView,
      className: "text-info",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Edit",
      key: "edit",
      permission: "company.update",
      icon: "edit",
      onClick: (row) => handleCompanyModal(UPDATE, row),
      className: "text-primary-dark",
      buttonProps: {
        size: "xs",
      },
    },
    {
      title: "Delete",
      key: "trash",
      permission: "company.remove",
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

  const columns: ColumnType<CompanyType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },

    {
      header: "Logo",
      key: "logoUpload",
      render: (value) => (
        <Image
          src={value?.url}
          title="Company Logo"
          className="size-14 rounded-full"
          radius="full"
          preview
        />
      ),
    },

    {
      header: "Name",
      key: "name",
    },
    {
      header: "Brand Name",
      key: "brandName",
      render: (value) => String(value ?? "-"),
    },

    {
      header: "Tax Type",
      key: "businessLabel",
      render: (value) => String(value ?? "-"),
    },

    {
      header: "Tax Number",
      key: "businessNumber",
      render: (value) => String(value ?? "-"),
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

  if (isError && !companies) {
    return <Error status={status} />;
  }

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <PageLayout>
      <PageLayout.Header title="Companies" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => handleCompanyModal(CREATE)}
          permission="company.create"
          addButtonLabel="Add Company"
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
          data={companies ?? []}
          columns={columns}
          getRowClassName={(row) =>
            row.isCurrent ? "bg-primary/10 hover:bg-primary/15" : undefined
          }
        />
      </PageLayout.Content>

      {/* Create / Update */}
      <CompanyFormModal
        open={formModalData !== null}
        action={formModalData?.action ?? CREATE}
        data={formModalData?.company}
        close={closeFormModal}
      />

      {/* View */}
      <CompanyDetailModal
        open={detailModalData !== null}
        data={detailModalData}
        close={closeDetailModal}
      />
    </PageLayout>
  );
};

export default CompanyPage;
