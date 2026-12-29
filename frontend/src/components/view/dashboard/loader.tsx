import { Skeleton } from "@/ui/skeleton";

const DashboardLoader = () => {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      {Array.from({ length: 7 }, (_, index) => (
        <div
          key={index}
          className="rounded-xl border border-border bg-card p-3.5"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-7 w-20" />
        </div>
      ))}
    </div>
  );
};

export default DashboardLoader;
