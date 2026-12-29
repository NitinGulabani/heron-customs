import { Skeleton } from "@/ui/skeleton";

const GeneralInformationLoader = () => {
  return (
    <div className="space-y-4 rounded-md border border-border p-4">
      <Skeleton className="h-5 w-40" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
};

export default GeneralInformationLoader;
