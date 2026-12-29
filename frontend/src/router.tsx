import { Route, Routes, BrowserRouter } from "react-router-dom";

import HomePage from "@/app/page";
import AuthLayout from "@/app/auth/layout";
import LoginPage from "@/app/auth/login/page";
import UserRoleLayout from "@/app/user/[role]/layout";
import DashboardPage from "@/app/user/[role]/page";
import UsersPage from "@/app/user/[role]/users/page";
import SessionsPage from "@/app/user/[role]/sessions/page";
import UserErrorPage from "@/app/user/[role]/error";
import NotFoundPage from "@/app/user/[role]/not-found";
import { RequireAuth } from "@/routes/require-auth";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
        </Route>

        <Route
          path="/user/:role"
          element={
            <RequireAuth>
              <UserRoleLayout />
            </RequireAuth>
          }
          errorElement={<UserErrorPage />}
        >
          <Route index element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="sessions" element={<SessionsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export { AppRouter };
