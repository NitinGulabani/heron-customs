"use client";

import { useEffect, useState } from "react";

import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";

import { Doughnut } from "react-chartjs-2";

import { useTheme } from "@/ui/theme";

import { readColor } from "../helper";

import { ChartSeriesProps } from "../type";

ChartJS.register(ArcElement, Tooltip, Legend);

const palette = ["text-info", "text-primary", "text-success", "text-warning"];

const DonutChart = ({ labels, data }: ChartSeriesProps) => {
  const { chart } = useTheme();

  const [colors, setColors] = useState<string[]>([]);

  useEffect(() => {
    setColors(palette.map((className) => readColor(className)));
  }, [chart.fill]);

  if (!labels.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No amounts in this range
      </div>
    );
  }

  return (
    <Doughnut
      data={{
        labels,
        datasets: [
          {
            data,
            backgroundColor: labels.map(
              (_, index) => colors[index % colors.length] || colors[0],
            ),
            borderColor: "transparent",
            borderWidth: 1,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,

        cutout: "62%",

        layout: {
          padding: {
            top: 8,
            bottom: 8,
            left: 16,
            right: 16,
          },
        },

        plugins: {
          legend: {
            display: true,
            position: "bottom",
            align: "center",

            labels: {
              boxWidth: 12,
              boxHeight: 12,
              padding: 16,
              usePointStyle: true,
              pointStyle: "circle",
              font: {
                size: 11,
              },
            },
          },

          tooltip: {
            displayColors: true,
          },
        },
      }}
    />
  );
};

export default DonutChart;
