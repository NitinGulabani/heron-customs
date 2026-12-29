
import { formatDate } from "@/lib/formatter";

import { DateTimeProps } from "./type";

const DateTime = ({ value, className }: DateTimeProps) => {
  if (!value) {
    return <span className={className}>-</span>;
  }

  return <span className={className}>{formatDate(value, "DD-MM-YYYY")}</span>;
};

export default DateTime;
