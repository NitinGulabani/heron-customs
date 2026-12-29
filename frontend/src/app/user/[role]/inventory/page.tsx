"use client";

import { useState } from "react";

import { PageLayout, Badge } from "@/ui";

import DataGrid from "@/ui/datagrid";

import { ColumnType } from "@/ui/type";

import { DataGridType } from "@/ui/enum";

import { FormAction } from "@/enums/module";

import { InventoryType } from "@/types/inventory";
import { InventoryType as InventoryEnum } from "@/enums/inventory";

import { InventoryFormModal } from "@/components/form";

import {
  Amount,
  DateTime,
  Error,
  FilterField,
  FilterValue,
  Toolbar,
} from "@/components/toolkit";

import { useApi, useModal, useSearch, usePagination } from "@/hooks";

import { upperCase } from "@/lib/formatter";

const breadCrumb = [
  {
    label: "Home",
    href: "user",
  },
  {
    label: "Inventory",
  },
];

const InventoryPage = () => {
  const { CREATE } = FormAction;
  const { IN, OUT, HOLD } = InventoryEnum;

  /**
   * --------------------------------------------------------------------------
   * Modal
   * --------------------------------------------------------------------------
   */

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    action: FormAction;
    inventory?: InventoryType;
  }>();

  /**
   * --------------------------------------------------------------------------
   * Search
   * --------------------------------------------------------------------------
   */

  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();

  /**
   * --------------------------------------------------------------------------
   * Filters
   * --------------------------------------------------------------------------
   */

  const [filters, setFilters] = useState<{
    type: string | null;
    itemId: string | null;
    dateFrom: Date | null;
    dateTo: Date | null;
  }>({
    type: null,
    itemId: null,
    dateFrom: null,
    dateTo: null,
  });

  const handleFilterChange = (name: string, value: FilterValue) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * --------------------------------------------------------------------------
   * Item Options
   * --------------------------------------------------------------------------
   */

  const { data: items = [], isLoading: itemsLoading } = useApi({
    endpoint: "item.list",
  });

  const itemOptions = (items ?? []).map((item: any) => ({
    label: item.name,
    value: String(item.id),
  }));

  /**
   * --------------------------------------------------------------------------
   * Queries
   * --------------------------------------------------------------------------
   */

  const hasSearchOrFilters =
    Boolean(search.trim()) ||
    Boolean(filters.type) ||
    Boolean(filters.itemId) ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo);

  const inventoryQuery = useApi({
    endpoint: "inventory.list",
    query: paginationQuery,
    enabled: !hasSearchOrFilters,
  });

  const inventorySearchQuery = useApi({
    endpoint: "inventory.search",
    query: {
      ...searchQuery,
      ...paginationQuery,
      type: filters.type ?? undefined,
      itemId: filters.itemId ?? undefined,
      dateFrom: filters.dateFrom ?? undefined,
      dateTo: filters.dateTo ?? undefined,
    },
    enabled: hasSearchOrFilters,
  });

  const activeQuery = hasSearchOrFilters
    ? inventorySearchQuery
    : inventoryQuery;

  const {
    data: inventories,
    isLoading,
    isError,
    status,
    code,
    action,
    message: errorMessage,
    meta: { total },
  } = activeQuery;

  /**
   * --------------------------------------------------------------------------
   * Handlers
   * --------------------------------------------------------------------------
   */
  const handleClearFilters = () => {
    setFilters({
      type: null,
      itemId: null,
      dateFrom: null,
      dateTo: null,
    });
  };
  const handleInventoryModal = (
    action: FormAction,
    inventory?: InventoryType,
  ) => {
    openModal({
      action,
      inventory,
    });
  };

  /**
   * --------------------------------------------------------------------------
   * Filter Configuration
   * --------------------------------------------------------------------------
   */

  const filterFields: FilterField[] = [
    {
      name: "type",
      label: "Status",
      type: "select" as const,
      placeholder: "Select status",
      options: [
        {
          label: "IN",
          value: IN,
        },
        {
          label: "OUT",
          value: OUT,
        },
        {
          label: "Hold",
          value: HOLD,
        },
      ],
    },
    {
      name: "itemId",
      label: "Item",
      type: "select" as const,
      placeholder: itemsLoading ? "Loading items..." : "Select item",
      options: itemOptions,
    },
    {
      name: "dateFrom",
      label: "From Date",
      type: "date" as const,
      placeholder: "Select from date",
      maxDate: filters.dateTo ?? new Date(),
    },
    {
      name: "dateTo",
      label: "To Date",
      type: "date" as const,
      placeholder: "Select to date",
      minDate: filters.dateFrom ?? undefined,
      maxDate: new Date(),
    },
  ];

  /**
   * --------------------------------------------------------------------------
   * Columns
   * --------------------------------------------------------------------------
   */

  const columns: ColumnType<InventoryType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Item",
      key: "item",
      render: (value) => String(value?.name ?? ""),
    },
    {
      header: "Quantity",
      key: "qty",
    },
    {
      header: "Price",
      key: "price",
      render: (value) => <Amount data={{ totalAmount: Number(value) || 0 }} />,
    },
    {
      header: "Type",
      key: "type",
      render: (value) => (
        <Badge
          label={upperCase(value ?? "")}
          variant={value === IN ? "success" : "error"}
        />
      ),
    },
    {
      header: "Created At",
      key: "createdAt",
      render: (value) => <DateTime value={value} />,
    },
  ];

  /**
   * --------------------------------------------------------------------------
   * Render
   * --------------------------------------------------------------------------
   */

  return (
    <Error
      permission="inventory.view"
      module="inventory"
      status={isError && !inventories ? status : undefined}
      code={code}
      action={action}
    >
      <PageLayout>
        <PageLayout.Header title="Inventory" breadcrumb={breadCrumb}>
          <Toolbar
            search={search}
            onSearch={setSearch}
            filters={filterFields}
            values={filters}
            onFilterChange={(name, value) =>
              handleFilterChange(String(name), value)
            }
            onClearFilters={handleClearFilters}
            onCreate={() => handleInventoryModal(CREATE)}
            permission="inventory.create"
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
            data={inventories ?? []}
            columns={columns}
          />
        </PageLayout.Content>

        <InventoryFormModal open={modalData !== null} close={closeModal} />
      </PageLayout>
    </Error>
  );
};

export default InventoryPage;
