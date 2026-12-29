import { ChartProps } from "./type";

const withAlpha = (color: string, alpha: number) => {
  const match = color.match(/rgba?\(([^)]+)\)/);

  if (!match) {
    return color;
  }

  const [red, green, blue] = match[1].split(",").map((part) => part.trim());

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

const readColor = (value: string) => {
  if (typeof document === "undefined" || !value) {
    return "";
  }

  const probe = document.createElement("span");
  const cssValue = value.includes("var(") || value.includes("color-mix(");

  if (cssValue) {
    probe.style.color = value;
    probe.style.backgroundColor = value;
  } else {
    probe.className = value;
  }

  document.body.appendChild(probe);

  const style = getComputedStyle(probe);
  const color = value.startsWith("bg-") ? style.backgroundColor : style.color;

  probe.remove();

  return color;
};

const seriesOf = ({ labels, data, label }: ChartProps) => {
  const chartData = data && !Array.isArray(data) ? data : undefined;

  return {
    labels: labels ?? chartData?.labels ?? [],

    data: Array.isArray(data) ? data : (chartData?.datasets?.[0]?.data ?? []),

    label: label ?? chartData?.datasets?.[0]?.label,
  };
};

export { readColor, withAlpha, seriesOf };
