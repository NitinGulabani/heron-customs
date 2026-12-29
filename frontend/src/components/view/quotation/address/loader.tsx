import { Skeleton } from "@/ui/skeleton";

const AddressInformationLoader = () => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="space-y-4 rounded-md border border-border p-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-24 w-full" />
      </div>
      <div className="space-y-4 rounded-md border border-border p-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
};

export default AddressInformationLoader;
