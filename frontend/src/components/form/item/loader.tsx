"use client";

import { Skeleton } from "@/ui/skeleton";

const ItemFormLoader = () => {
  return (
    <div className="w-full space-y-4">
      {/* Images */}
      <div className="space-y-3 rounded-sm border border-neutral-600/30 p-4">
        <Skeleton className="h-40 w-full" />

        <div className="flex flex-col items-center gap-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>

      {/* Image list */}
      <div className="space-y-2">
        <Skeleton className="h-5 w-20" />

        <div className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>

      {/* Item fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />

        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />

        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>

      {/* Description */}
      <Skeleton className="h-24 w-full" />

      {/* Actions */}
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

export default ItemFormLoader;
