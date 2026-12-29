import { Icon } from "@/ui/icon";
import { Link } from "@/ui";

import { SummaryCardProps } from "./type";

const SummaryCard = ({ item, value }: SummaryCardProps) => {
  const content = (
    <div
      className={`group relative flex h-full min-h-[7.5rem] flex-col overflow-hidden rounded-xl border border-border/70 bg-card bg-white/5 p-4 shadow shadow-muted transition-all duration-200 ${
        item.route
          ? "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {item.title}
          </p>

          <p className="mt-3 text-xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>

        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
        >
          <Icon icon={item.icon} className="text-base" />
        </span>
      </div>

      {item.route ? (
        <div className="mt-auto flex items-center justify-end gap-1 pt-3 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
          View details
          <Icon
            icon="arrowUpRight"
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </div>
      ) : null}
    </div>
  );

  return item.route ? (
    <Link href={item.route} className="block h-full">
      {content}
    </Link>
  ) : (
    <div className="h-full">{content}</div>
  );
};

export default SummaryCard;
