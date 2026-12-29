import { Outlet } from "react-router-dom";

import UserLayout from "@/layouts/user/user-layout";

const Layout = () => {
  return (
    <UserLayout>
      <Outlet />
    </UserLayout>
  );
};

export default Layout;
