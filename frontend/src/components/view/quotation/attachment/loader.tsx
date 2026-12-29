import { Skeleton } from "@/ui/skeleton";

const AttachmentInformationLoader = () => {
  return (
    <div className="space-y-4 rounded-md border border-border p-4">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-8 w-48" />
    </div>
  );
};

export default AttachmentInformationLoader;
