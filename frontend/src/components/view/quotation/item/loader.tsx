import { Skeleton } from "@/ui/skeleton";

import { SummaryInformationLoader } from "../summary";

const ItemInformationLoader = () => {
  return (
    <div className="space-y-4 rounded-md border border-border p-4">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-28 w-full" />
      <SummaryInformationLoader />
    </div>
  );
};

export default ItemInformationLoader;
