"use client";

import { Image, Section } from "@/ui";
import { DataGrid } from "@/ui/dynamic";
import Text from "@/ui/text";

import { DataGridType } from "@/ui/enum";
import { ColumnType } from "@/ui/datagrid/table";
import { Mode } from "@/enums/payment";
import { Amount } from "@/components/toolkit";

import { useBranch } from "@/hooks";
import { QuotationItemType } from "@/types/quotation";

import { formatDiscount } from "../helper";
import { SummaryInformation } from "../summary";
import { ItemInformationProps } from "./type";

type ItemRow = QuotationItemType & { id: number };

const ItemInformation = ({
  items,
  mode,
  totals,
  roundOff = false,
  discountLabel,
}: ItemInformationProps) => {
  const { currency } = useBranch();
  const rows: ItemRow[] = items.map((item, index) => ({
    ...item,
    id: Number(item.id ?? index + 1),
  }));

  const perItem = mode === Mode.PER_ITEM;

  const columns: ColumnType<ItemRow>[] = [
    {
      header: "#",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Image",
      render: (_, row) =>
        row.thumbnailUpload?.url ? (
          <Image src={row.thumbnailUpload.url} alt={row.name} className="size-10 shrink-0 object-cover" radius="xs" preview />
        ) : (
          "—"
        ),
    },
    {
      header: "Name",
      key: "name",
      render: (value) => <span className="truncate text-sm font-medium">{String(value || "—")}</span>,
    },
    {
      header: "Description",
      key: "description",
      render: (value) =>
        value ? <Text html={String(value)} className="max-w-xs text-sm text-muted-foreground" lineClamp={2} /> : "—",
    },
    {
      header: "Quantity",
      key: "quantity",
    },
    {
      header: "Price",
      key: "itemCost",
      render: (value) => <Amount data={{ totalAmount: Number(value ?? 0) }} />,
    },
    ...(perItem
      ? [
          {
            header: "Discount",
            key: "discountValue",
            render: (_, row) => formatDiscount(row.discountType, row.discountValue, currency) || "N/A",
          },
          {
            header: "Tax",
            key: "taxValue",
            render: (value) => (value !== null && value !== undefined ? `${Number(value)}%` : "N/A"),
          },
        ]
      : []),
    {
      header: "Total",
      render: (_, row) => (
        <Amount
          type="itemTotal"
          data={{
            mode,
            items: [
              {
                quantity: row.quantity,
                cost: row.itemCost,
                taxValue: row.taxValue,
                discountType: row.discountType,
                discountValue: row.discountValue,
              },
            ],
          }}
        />
      ),
    },
  ];

  return (
    <Section title="Items">
      <div className="flex flex-col gap-4">
        <DataGrid
          type={DataGridType.TABLE}
          data={rows}
          columns={columns}
          total={rows.length}
          pagination={false}
          error={!rows.length}
        />

        <SummaryInformation
          data={totals}
          roundOff={roundOff}
          discountLabel={discountLabel}
        />
      </div>
    </Section>
  );
};

export default ItemInformation;
