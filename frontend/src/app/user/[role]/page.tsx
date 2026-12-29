
import { PageLayout } from "@/ui";
import { useUser } from "@/stores/user";

const DashboardPage = () => {
  const { user } = useUser();

  return (
    <PageLayout>
      <PageLayout.Header title="Dashboard" breadcrumb={[{ label: "Home" }]} />
      <PageLayout.Content>
        <div className="rounded-2xl border border-border bg-background p-6">
          <p className="text-lg font-semibold">{user?.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
          <p className="mt-3 text-sm">Role: {String(user?.role ?? "")}</p>
        </div>
      </PageLayout.Content>
    </PageLayout>
  );
};

export default DashboardPage;
