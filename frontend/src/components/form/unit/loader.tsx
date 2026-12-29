"use client";

import { Skeleton } from "@/ui/skeleton";

const UnitFormLoader = () => {
  return (
    <div className="w-full space-y-4">
      <Skeleton className="h-10 w-full" />

      <Skeleton className="h-10 w-full" />

      <Skeleton className="h-10 w-full" />

      <Skeleton className="h-24 w-full" />

      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-16" />

        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
    </div>
  );
};

export default UnitFormLoader;
