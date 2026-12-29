"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { formatAmount, formatDate } from "@/lib/formatter";
import { useTheme } from "@/ui/theme";

import { readColor, withAlpha } from "../helper";
import { ChartSeriesProps } from "../type";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  Legend,
);

const chartDate = (value: string, withYear: boolean) =>
  formatDate(value, withYear ? "DD MMM YYYY" : "DD MMM");

const spansYears = (labels: string[]) =>
  new Set(labels.map((label) => label.slice(0, 4))).size > 1;

const chartMax = (data: number[]) => {
  const peak = Math.max(0, ...data.map((value) => Number(value) || 0));

  if (!peak) {
    return 1;
  }

  return undefined;
};

const LineChart = ({
  labels = [],
  data = [],
  label = "Amount",
}: ChartSeriesProps) => {
  const { chart, colors } = useTheme();

  const line = readColor(chart.line);
  const fill = readColor(chart.fill);
  const muted = readColor(colors.mutedForeground);
  const background = readColor(colors.background);
  const withYear = spansYears(labels);
  const single = labels.length === 1;
  const suggestedMax = chartMax(data);

  if (!labels.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No data available
      </div>
    );
  }

  const area = fill || withAlpha(line, 0.18);

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label,
            data,
            borderColor: line,
            backgroundColor: area,
            borderWidth: 2.5,
            borderDash: [],
            pointRadius: single ? 5 : 0,
            pointHoverRadius: 5,
            pointBackgroundColor: line,
            pointBorderColor: background,
            pointBorderWidth: 2,
            pointHitRadius: 8,
            tension: 0.35,
            fill: "origin",
            cubicInterpolationMode: "monotone",
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 12,
            right: 8,
          },
        },
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            displayColors: false,
            padding: 10,
            titleMarginBottom: 6,
            callbacks: {
              title: (items) => chartDate(String(items[0]?.label ?? ""), true),
              label: (context) =>
                `${label}: ${formatAmount(Number(context.parsed.y) || 0)}`,
            },
          },
        },
        scales: {
          x: {
            border: {
              display: false,
            },
            grid: {
              display: false,
              drawTicks: false,
            },
            ticks: {
              color: muted,
              font: {
                size: 11,
              },
              callback: (value) =>
                chartDate(labels[Number(value)] ?? "", withYear),
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax,
            grace: suggestedMax ? 0 : "25%",
            border: {
              display: false,
              dash: [],
            },
            grid: {
              color: withAlpha(muted, 0.08),
              drawTicks: false,
              lineWidth: 1,
            },
            ticks: {
              color: muted,
              padding: 8,
              maxTicksLimit: 5,
              font: {
                size: 11,
              },
            },
          },
        },
      }}
    />
  );
};

export default LineChart;
