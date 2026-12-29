import { Skeleton } from "@/ui/skeleton";

const BranchOverviewLoader = () => {
  return (
    <div className="flex flex-col gap-5 rounded-md border border-border p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-lg" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>

      <div className="flex flex-col items-end gap-4">
        <Skeleton className="h-8 w-8" />
        <div className="flex gap-6">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>
    </div>
  );
};

export default BranchOverviewLoader;
