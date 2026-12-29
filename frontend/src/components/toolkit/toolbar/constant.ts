import { TimeFilter } from "./enum";

const options = [
  {
    label: "Today",
    value: TimeFilter.TODAY,
  },
  {
    label: "Yesterday",
    value: TimeFilter.YESTERDAY,
  },
  {
    label: "This Week",
    value: TimeFilter.THIS_WEEK,
  },
  {
    label: "This Month",
    value: TimeFilter.THIS_MONTH,
  },
  {
    label: "6 Months",
    value: TimeFilter.SIX_MONTHS,
  },
  {
    label: "This Year",
    value: TimeFilter.THIS_YEAR,
  },
  {
    label: "Custom",
    value: TimeFilter.CUSTOM,
  },
];
export { options };
