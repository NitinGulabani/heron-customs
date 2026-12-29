"use client";

import { Amount } from "@/components/toolkit";
import { useApi } from "@/hooks/api";

import { toFilters } from "../helper";
import DashboardLoader from "../loader";
import { DashboardSummaryProps } from "./type";
import { overviewItems } from "./constant";
import SummaryCard from "./card";

const Summary = ({ filters }: DashboardSummaryProps) => {
  const { data, isLoading } = useApi({
    endpoint: "dashboard.summary",
    query: toFilters(filters),
  });

  if (isLoading) {
    return <DashboardLoader />;
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      {overviewItems.map((item) => {
        const raw = data?.[item.key] ?? null;

        const value = item.isAmount ? (
          raw != null ? (
            <Amount data={{ totalAmount: Number(raw) }} />
          ) : (
            "—"
          )
        ) : (
          (raw ?? 0)
        );

        return <SummaryCard key={item.title} item={item} value={value} />;
      })}
    </div>
  );
};

export default Summary;
