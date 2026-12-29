type ChartType = "line" | "pie" | "donut";

type ChartDataset = {
  label?: string;
  data?: number[];
};

type ChartData = {
  labels?: string[];
  datasets?: ChartDataset[];
};

type ChartProps = {
  type?: ChartType;
  labels?: string[];
  data?: number[] | ChartData;
  label?: string;
};

type ChartSeriesProps = {
  labels: string[];
  data: number[];
  label?: string;
};

export type {
  ChartType,
  ChartProps,
  ChartSeriesProps,
  ChartData,
  ChartDataset,
};
