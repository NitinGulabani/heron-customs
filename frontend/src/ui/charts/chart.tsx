import DonutChart from "./donut";
import { seriesOf } from "./helper";
import LineChart from "./line";
import PieChart from "./pie";

import { ChartProps, ChartType } from "./type";

const Chart = (props: ChartProps) => {
  const { type = "line" } = props;
  const series = seriesOf(props);

  const charts = {
    pie: PieChart,
    donut: DonutChart,
    line: LineChart,
  };

  const Component = charts[type] ?? charts.line;

  return <Component {...series} />;
};

export default Chart;
