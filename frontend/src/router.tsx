import { Route, Routes, BrowserRouter } from "react-router-dom";

import HomePage from "@/app/page";
import AuthLayout from "@/app/auth/layout";
import LoginPage from "@/app/auth/login/page";
import UserRoleLayout from "@/app/user/[role]/layout";
import DashboardPage from "@/app/user/[role]/page";
import UsersPage from "@/app/user/[role]/users/page";
import SessionsPage from "@/app/user/[role]/sessions/page";
import DeclarationsPage from "@/app/user/[role]/declarations/page";
import DeclarationViewPage from "@/app/user/[role]/declarations/view/page";
import ImportersPage from "@/app/user/[role]/importers/page";
import PortsPage from "@/app/user/[role]/ports/page";
import ExchangeRatesPage from "@/app/user/[role]/exchange-rates/page";
import ApprovalRulesPage from "@/app/user/[role]/approval-rules/page";
import ApiKeysPage from "@/app/user/[role]/api-keys/page";
import WebhooksPage from "@/app/user/[role]/webhooks/page";
import ReportsPage from "@/app/user/[role]/reports/page";
import AuditPage from "@/app/user/[role]/audit/page";
import SettingsPage from "@/app/user/[role]/settings/page";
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
          <Route path="declarations" element={<DeclarationsPage />} />
          <Route path="declarations/view/:id" element={<DeclarationViewPage />} />
          <Route path="importers" element={<ImportersPage />} />
          <Route path="ports" element={<PortsPage />} />
          <Route path="exchange-rates" element={<ExchangeRatesPage />} />
          <Route path="approval-rules" element={<ApprovalRulesPage />} />
          <Route path="api-keys" element={<ApiKeysPage />} />
          <Route path="webhooks" element={<WebhooksPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export { AppRouter };
