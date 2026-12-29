"use client";

import { Image } from "@/ui";
import { Icon } from "@/ui/icon";
import { Amount, useAccess } from "@/components/toolkit";
import { useApi, useRedirect } from "@/hooks";
import { ItemType } from "@/types/item";

import { toAmountData } from "../helper";
import { DashboardPanel, DashboardRow } from "../panel";

const StockAlerts = () => {
  const { can } = useAccess();
  const { redirect } = useRedirect();
  const canView = can("item.view");
  const { data, isLoading } = useApi({
    endpoint: "dashboard.stockAlerts",
    enabled: canView,
  });
  const items = (data ?? []) as ItemType[];

  if (!canView) {
    return null;
  }

  return (
    <DashboardPanel
      title="Stock Alert"
      compact
      emptyMessage="No stock alerts"
      loading={isLoading}
      isEmpty={!items.length}
    >
      {items.map((item) => {
        const stock = Number(item.currentStock ?? 0);
        const unavailable = stock <= 0;
        const thumbnail = item.thumbnail?.url;

        return (
          <DashboardRow
            key={item.id}
            media={
              thumbnail ? (
                <Image
                  src={thumbnail}
                  alt={item.name}
                  className="size-10 shrink-0 object-cover"
                  radius="sm"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-warning/15 text-warning">
                  <Icon icon="product" className="text-sm" />
                </span>
              )
            }
            title={item.name}
            subtitle={<Amount data={toAmountData(item.price)} />}
            value={
              <span
                className={`text-xs font-semibold ${
                  unavailable ? "text-danger" : "text-warning"
                }`}
              >
                {stock}
                {item.unit?.code ? ` ${item.unit.code}` : ""}
              </span>
            }
            onClick={() => redirect("inventory")}
          />
        );
      })}
    </DashboardPanel>
  );
};

export default StockAlerts;
