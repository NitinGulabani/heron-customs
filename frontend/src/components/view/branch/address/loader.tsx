import { Skeleton } from "@/ui/skeleton";

const AddressInformationLoader = () => {
  return (
    <div className="space-y-4 rounded-md border border-border p-4">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
};

export default AddressInformationLoader;
