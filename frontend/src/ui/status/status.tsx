import { StatusBadgeProps, StatusCardGroupProps, StatusCardProps } from "./type";
import { DEFAULT_COLOR_CONFIG, STATUS_CONFIG_MAP } from "./constant";
// import { STATUS_CARD_MAP } from "@/config/ui/status";

type StatusType = "ACTIVE" | "INACTIVE" | "PENDING" | "BLOCKED" | "DELETED" | string;

type StatusProps = {
  status?: StatusType;
  type?: keyof typeof STATUS_CONFIG_MAP;
};

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-green-100/30 text-green-300",
  INACTIVE: "bg-gray-100/10 text-gray-300",
  PENDING: "bg-yellow-100/10 text-yellow-300",
  BLOCKED: "bg-red-100/10 text-red-300",
  DELETED: "bg-neutral-200 text-neutral-300",
};

const formatStatusLabel = (value?: string) => {
  if (!value) return "UNKNOWN";

  return value
    .toLowerCase()
    .replace(/[_:\-]+/g, " ") // replace separators with space
    .replace(/\s+/g, " ") // clean multiple spaces
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()); // capitalize words
};

const Status: React.FC<StatusProps> = ({ status, type }) => {
  const normalizedStatus = status?.toLowerCase();

  const configSet = type ? STATUS_CONFIG_MAP[type] : null;

  const style =
    (normalizedStatus && configSet && configSet[normalizedStatus] && `${configSet[normalizedStatus].bg} ${configSet[normalizedStatus].text}`) ||
    "bg-gray-100/10 text-gray-300";

  return (
    <span className={`inline-flex items-center h-7 px-3 rounded-full w-fit text-xs font-medium ${style}`}>
      {formatStatusLabel(status) || "UNKNOWN"}
    </span>
  );
};

export const StatusCard: React.FC<StatusCardProps> = ({ label, value, color = "gray", className = "", config, status, type }) => {
  const normalizedStatus = status?.toLowerCase();

  const configSet = type ? STATUS_CONFIG_MAP[type] : null;

  const resolvedConfig =
    config || (normalizedStatus && configSet && configSet[normalizedStatus]) || DEFAULT_COLOR_CONFIG[color] || DEFAULT_COLOR_CONFIG.gray;

  const { bg, text } = resolvedConfig;

  return (
    <div className={`${className} p-3 min-h-24  rounded border  ${bg}`}>
      <h1 className=" font-medium text-neutral-300">{label}</h1>
      <p className={`text-lg font-semibold ${text}`}>{value}</p>
    </div>
  );
};

// export const StatusCardGroup: React.FC<StatusCardGroupProps> = ({ counts, type, className = "" }) => {
//   const metaSet = type ? STATUS_CARD_MAP[type] : null;

//   return (
//     <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 ${className}`}>
//       {Object.entries(counts).map(([key, value]) => {
//         const normalizedKey = key.toLowerCase();

//         const label = metaSet?.[normalizedKey]?.label || formatStatusLabel(key);

//         return <StatusCard key={key} label={label} value={value} status={normalizedKey} type={type} />;
//       })}
//     </div>
//   );
// };

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  value,
  trueLabel = "Active",
  falseLabel = "Inactive",
  trueClassName = "bg-green-100/10 text-green-300",
  falseClassName = "bg-red-500/60 text-red-200",
  className = "",
}) => {
  const label = value ? trueLabel : falseLabel;

  const styles = value ? trueClassName : falseClassName;

  return <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-medium ${styles} ${className}`}>{label}</span>;
};

export default Status;
