import { Skeleton } from "@/ui";

import { overviewItems } from "./constant";

const SummaryLoader = () => {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      {overviewItems.map((item) => (
        <div
          key={item.title}
          className="rounded-xl border border-border/70 bg-card p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-20 rounded" />

              <Skeleton className="mt-4 h-6 w-24 rounded" />
            </div>

            <Skeleton className="size-10 shrink-0 rounded-xl" />
          </div>

          {item.route && (
            <div className="mt-3 flex justify-end">
              <Skeleton className="h-3 w-20 rounded" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default SummaryLoader;
