import { Skeleton } from "@/ui/skeleton";

const UploadInformationLoader = () => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="space-y-4 rounded-md border border-border p-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="size-24" />
      </div>
      <div className="space-y-4 rounded-md border border-border p-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="size-24" />
      </div>
    </div>
  );
};

export default UploadInformationLoader;
