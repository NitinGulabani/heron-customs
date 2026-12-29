import { Skeleton } from "@/ui/skeleton";

const SummaryInformationLoader = () => {
  return (
    <div className="flex justify-end">
      <div className="w-full max-w-sm space-y-3 rounded-md border border-border p-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
    </div>
  );
};

export default SummaryInformationLoader;
