"use client";

import { useEffect, useState } from "react";
import { ArcElement, Chart as ChartJS, Tooltip } from "chart.js";
import { Pie } from "react-chartjs-2";

import { useTheme } from "@/ui/theme";

import { readColor } from "../helper";
import { ChartSeriesProps } from "../type";

ChartJS.register(ArcElement, Tooltip);

const palette = ["text-info", "text-primary", "text-success", "text-warning"];

const PieChart = ({ labels, data }: ChartSeriesProps) => {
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
    <Pie
      data={{
        labels,
        datasets: [
          {
            data,
            backgroundColor: labels.map((_, index) => colors[index % colors.length] || colors[0]),
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
      }}
    />
  );
};

export default PieChart;
