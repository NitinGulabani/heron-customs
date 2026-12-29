import { toQueryDate } from "@/components/form/report/invoice/helper";
import { PaymentStatus } from "@/enums/payment";

import { DashboardChart, DashboardFilters } from "./type";

const defaultFilters = (): DashboardFilters => {
  const today = new Date();

  return {
    fromDate: new Date(today.getFullYear(), today.getMonth(), 1),
    toDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  };
};

const toFilters = (filters: DashboardFilters) => ({
  fromDate: toQueryDate(new Date(filters.fromDate)),
  toDate: toQueryDate(new Date(filters.toDate)),
});

const toReportPayload = (filters: DashboardFilters) => ({
  fromDate: toQueryDate(new Date(filters.fromDate)),
  toDate: toQueryDate(new Date(filters.toDate)),
  amount: {
    operator: "gt" as const,
    price: 0,
  },
  page: 1,
  limit: 5,
});

const emptyChart = (): DashboardChart => ({
  labels: [],
  data: [],
});

const toPercentChart = (counts: Record<string, number>): DashboardChart => {
  const entries = Object.entries(counts).filter(([, count]) => count > 0);

  if (!entries.length) {
    return emptyChart();
  }

  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return {
    labels: entries.map(([label]) => label),
    data: entries.map(([, count]) =>
      total > 0 ? Number(((count / total) * 100).toFixed(2)) : 0,
    ),
  };
};

const labelStatus = (value?: string | null) => {
  if (!value) {
    return "Not set";
  }

  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ");
};

const paymentStatusChart = (
  rows: { paymentStatus?: string | null }[],
): DashboardChart => {
  const counts: Record<string, number> = {};

  rows.forEach((row) => {
    const status = row.paymentStatus ?? PaymentStatus.PENDING;
    const label =
      status === PaymentStatus.PAID
        ? "Paid"
        : status === PaymentStatus.PARTIAL
          ? "Partial"
          : status === PaymentStatus.PENDING
            ? "Pending"
            : labelStatus(status);

    counts[label] = (counts[label] ?? 0) + 1;
  });

  return toPercentChart(counts);
};

const activeChart = (rows: { isActive?: boolean | null }[]): DashboardChart => {
  const counts: Record<string, number> = {
    Active: 0,
    Inactive: 0,
  };

  rows.forEach((row) => {
    if (row.isActive) {
      counts.Active += 1;
    } else {
      counts.Inactive += 1;
    }
  });

  return toPercentChart(counts);
};

const whatsappStatusChart = (
  rows: { whatsappLastStatus?: string | null }[],
): DashboardChart => {
  const counts: Record<string, number> = {};

  rows.forEach((row) => {
    const label = labelStatus(row.whatsappLastStatus);
    counts[label] = (counts[label] ?? 0) + 1;
  });

  return toPercentChart(counts);
};

const inDateRange = (
  value: string | Date | null | undefined,
  filters: DashboardFilters,
) => {
  if (!value) {
    return false;
  }

  const date = new Date(value);
  const start = new Date(filters.fromDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(filters.toDate);
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
};

const toDateKey = (value: string | Date) => {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
};

const countByDateChart = (
  rows: { date?: string | Date | null }[],
  filters: DashboardFilters,
): DashboardChart => {
  const counts: Record<string, number> = {};
  const start = new Date(filters.fromDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(filters.toDate);
  end.setHours(0, 0, 0, 0);

  const cursor = new Date(start);

  while (cursor <= end) {
    counts[toDateKey(cursor)] = 0;
    cursor.setDate(cursor.getDate() + 1);
  }

  rows.forEach((row) => {
    if (!row.date || !inDateRange(row.date, filters)) {
      return;
    }

    const key = toDateKey(row.date);
    counts[key] = (counts[key] ?? 0) + 1;
  });

  const labels = Object.keys(counts);

  return {
    labels,
    data: labels.map((label) => counts[label] ?? 0),
  };
};

const toAmountData = (amount?: number | null) => ({
  totalAmount: Number(amount) || 0,
});

export {
  defaultFilters,
  toFilters,
  toReportPayload,
  emptyChart,
  paymentStatusChart,
  activeChart,
  whatsappStatusChart,
  inDateRange,
  labelStatus,
  countByDateChart,
  toAmountData,
};
