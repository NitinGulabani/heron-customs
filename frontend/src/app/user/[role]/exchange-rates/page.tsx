import dayjs from "dayjs";

import { PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType, EntityAction } from "@/ui/type";
import { alert } from "@/ui/alert/service";

import { ExchangeRateFormModal } from "@/components/form";
import { Button, PermissionActions, useAccess } from "@/components/toolkit";
import { Error } from "@/components/error";

import { useApi, useApiMutation, useModal, usePagination } from "@/hooks";
import { useUser } from "@/stores/user";
import { ExchangeRateType } from "@/types/master";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Exchange Rates" }];

const ExchangeRatesPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const { query, handlePageChange } = usePagination();
  const { open, close, data: modal } = useModal<{ rate?: ExchangeRateType }>();
  const { mutate: remove, isPending: removing } = useApiMutation();

  const {
    data: rates,
    isLoading,
    isError,
    status,
    meta: { total },
  } = useApi({
    endpoint: "exchangeRate.list",
    query,
    enabled: can("exchangeRate.view"),
  });

  const month = (rate: ExchangeRateType) => dayjs(`${rate.month}-01`).format("MMMM YYYY");

  const handleRemove = async (rate: ExchangeRateType) => {
    const confirmed = await alert.confirm({
      message: `Remove the ${rate.currency} rate for ${month(rate)}?`,
      type: "warning",
      confirmLabel: "Remove",
      cancelLabel: "Cancel",
    });

    if (confirmed) {
      remove({ endpoint: "exchangeRate.remove", params: { id: rate.id } });
    }
  };

  const actions: EntityAction<ExchangeRateType>[] = [
    {
      title: "Edit",
      key: "edit",
      permission: "exchangeRate.update",
      icon: "edit",
      onClick: (rate) => open({ rate }),
      className: "text-primary-dark",
      buttonProps: { size: "xs" },
    },
    {
      title: "Remove",
      key: "trash",
      permission: "exchangeRate.remove",
      icon: "trash",
      onClick: handleRemove,
      className: "text-danger",
      buttonProps: { size: "xs", disabled: removing },
    },
  ];

  const columns: ColumnType<ExchangeRateType>[] = [
    { header: "Month", key: "month", render: (_, row) => month(row) },
    { header: "Currency", key: "currency" },
    {
      header: `Value of 1 unit in ${user?.organisation?.baseCurrency ?? "base currency"}`,
      key: "rate",
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  if (!can("exchangeRate.view")) {
    return <Error status={403} />;
  }

  if (isError && !rates) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Exchange Rates" breadcrumb={breadCrumb}>
        <Button
          icon="add"
          label="Add"
          permission="exchangeRate.create"
          onClick={() => open({})}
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
          data={rates ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <ExchangeRateFormModal open={modal !== null} data={modal?.rate} close={close} />
    </PageLayout>
  );
};

export default ExchangeRatesPage;
