import { Skeleton } from "@/ui/skeleton";

const AccountInformationLoader = () => {
  return (
    <div className="space-y-4 rounded-md border border-border p-4">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
};

export default AccountInformationLoader;
