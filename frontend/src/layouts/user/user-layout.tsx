
import {
  useApi,
  useApiEffect,
  useApiMutation,
  useLiveUpdates,
  useRedirect,
  useResponsiveSidebar,
} from "@/hooks";

import { clearAuth } from "@/storage/auth";
import { useUser } from "@/stores/user";
import { Loader } from "@/ui";

import Sidebar from "./sidebar";
import Navbar from "./navbar";

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  const { isMobile, sidebar, setSidebar } = useResponsiveSidebar();

  const { user, setUser, clearUser } = useUser();

  const { redirect } = useRedirect();
  useLiveUpdates();

  const userQuery = useApi({
    endpoint: "auth.me",
  });

  const { isLoading, isError, isFetching } = userQuery;
  useApiEffect(userQuery, {
    onSuccess: (data) => {
      if (data) {
        setUser(data);
      }
    },
  });

  const finishLogout = async () => {
    await clearAuth();
    clearUser();
    redirect("auth.login");
  };

  const { mutate: logout } = useApiMutation({
    success: finishLogout,
    error: finishLogout,
  });

  const handleToggle = () => {
    setSidebar((current) => !current);
  };

  const handleLogout = () => {
    logout({
      endpoint: "auth.logout",
    });
  };

  if (isLoading) {
    return <Loader />;
  }

  if (isError && !isFetching) {
    redirect("auth.login");
    return;
  }

  const collapsed = !isMobile && !sidebar;

  return (
    user && (
      <main className="flex min-h-screen bg-background text-foreground">
        {!isMobile && (
          <div
            className={`sticky top-0 h-screen shrink-0 ${
              collapsed ? "w-16" : "w-64"
            }`}
          >
            <Sidebar
              collapsed={collapsed}
              isMobile={false}
              onClose={handleToggle}
              onExpand={() => setSidebar(true)}
              onLogout={handleLogout}
            />
          </div>
        )}

        {isMobile && sidebar && (
          <div className="fixed inset-0 z-40">
            <button
              type="button"
              className="absolute inset-0 bg-foreground/40"
              onClick={handleToggle}
              aria-label="Close sidebar"
            />

            <div className="relative h-full w-64">
              <Sidebar
                collapsed={false}
                isMobile
                onClose={() => setSidebar(false)}
                onExpand={() => setSidebar(true)}
                onLogout={handleLogout}
              />
            </div>
          </div>
        )}

        <section className="flex min-w-0 flex-1 flex-col">
          <Navbar
            sidebar={sidebar}
            isMobile={isMobile}
            onToggle={handleToggle}
            onLogout={handleLogout}
          />

          <div className="min-w-0 flex-1 overflow-x-hidden">{children}</div>
        </section>
      </main>
    )
  );
};

export default UserLayout;
