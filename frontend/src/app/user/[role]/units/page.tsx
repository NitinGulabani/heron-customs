"use client";

import { PageLayout, Badge } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { Switch } from "@/ui/input";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";
import { FormAction } from "@/enums/module";

import { UnitType } from "@/types/unit";
import { UnitFormModal } from "@/components/form";
import { DateTime, Description, PermissionActions, Toolbar, Error } from "@/components/toolkit";

import { useApi, useApiMutation, useModal, useSearch, usePagination } from "@/hooks";
import { alert } from "@/ui/alert/service";


const breadCrumb = [{ label: "Home", href: "user" }, { label: "Units" }];

const UnitPage = () => {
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
    unit?: UnitType;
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

  const unitQuery = useApi({
    endpoint: "unit.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const unitSearchQuery = useApi({
    endpoint: "unit.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? unitSearchQuery : unitQuery;

  const {
    data: units,
    isLoading,
    isError,
    status,
    code,
    action,
    meta: { total },
  } = activeQuery;


  /* -------------------------------------------------------------------------- */
  /*                                  Handlers                                  */
  /* -------------------------------------------------------------------------- */

  const handleUnitModal = (action: FormAction, unit?: UnitType) => {
    openModal({
      action,
      unit,
    });
  };

  const handleStatus = (unit: UnitType, isActive: boolean) => {
    updateStatus({
      endpoint: "unit.status",
      params: {
        id: String(unit.id),
      },
      data: {
        isActive,
      },
    });
  };

  const handleDelete = async (unit: UnitType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${unit.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "unit.remove",
      params: {
        id: String(unit.id),
      },
    });
  };

  /* -------------------------------------------------------------------------- */
  /*                                  Actions                                   */
  /* -------------------------------------------------------------------------- */

  const actions: EntityAction<UnitType>[] = [
    {
      title: "Edit",
      key: "edit",
      permission: "unit.update",
      icon: "edit",
      onClick: (row) => handleUnitModal(UPDATE, row),
      className: "text-primary-dark",
    },
    {
      title: "Delete",
      key: "trash",
      permission: "unit.remove",
      icon: "trash",
      onClick: handleDelete,
      className: "text-danger",
      disabled: removePending,
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                  Columns                                   */
  /* -------------------------------------------------------------------------- */

  const columns: ColumnType<UnitType>[] = [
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
      header: "Code",
      key: "code",
      // render: (value) => (
      //   <Badge label={String(value ?? "")} variant="contrast" />
      // ),
    },
    {
      header: "NIC Unit Code",
      key: "nicUnitCode",
      // render: (value) => (
      //   <Badge label={String(value ?? "-")} variant="contrast" />
      // ),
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
  /*                                   Error                                    */
  /* -------------------------------------------------------------------------- */

  

  /* -------------------------------------------------------------------------- */
  /*                                  Render                                    */
  /* -------------------------------------------------------------------------- */

  return (
    <Error
      permission="unit.view"
      module="unit"
      status={isError ? status : undefined}
      code={code}
      action={action}
    >
      <PageLayout>
      <PageLayout.Header title="Units" breadcrumb={breadCrumb}>
        <Toolbar
          search={search}
          onSearch={setSearch}
          onCreate={() => handleUnitModal(CREATE)}
          permission="unit.create"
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
          data={units ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <UnitFormModal
        open={modalData !== null}
        action={modalData?.action ?? CREATE}
        data={modalData?.unit}
        close={closeModal}
      />
    </PageLayout>
    </Error>
  );
};

export default UnitPage;
