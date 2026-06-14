import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { PERMISSIONS, ROUTE_PATHS } from "@/config";
import { AuthLayout, DashboardLayout } from "@/layouts";
import { PermissionRoute, ProtectedRoute } from "./guards";

const LoginPage = lazy(() => import("@/pages/auth"));
const ChatPage = lazy(() => import("@/pages/chat"));
const ConversationsPage = lazy(() => import("@/pages/conversations"));
const DocumentsPage = lazy(() => import("@/pages/documents"));
const SettingsPage = lazy(() => import("@/pages/settings"));
const AdminUsersPage = lazy(() => import("@/pages/admin/AdminUsersPage"));
const AdminQuotasPage = lazy(() => import("@/pages/admin/AdminQuotasPage"));
const AdminUsagePage = lazy(() => import("@/pages/admin/AdminUsagePage"));
const AdminDebugPage = lazy(() => import("@/pages/admin/AdminDebugPage"));

export const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path={ROUTE_PATHS.LOGIN}
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to={ROUTE_PATHS.CHAT} replace />} />
          <Route path={ROUTE_PATHS.CHAT} element={<ChatPage />} />
          <Route path={ROUTE_PATHS.CONVERSATIONS} element={<ConversationsPage />} />
          <Route path={ROUTE_PATHS.DOCUMENTS} element={<DocumentsPage />} />
          <Route path={ROUTE_PATHS.SETTINGS} element={<SettingsPage />} />
          <Route element={<PermissionRoute permission={PERMISSIONS.MANAGE_USERS} />}>
            <Route path={ROUTE_PATHS.ADMIN_USERS} element={<AdminUsersPage />} />
          </Route>
          <Route element={<PermissionRoute permission={PERMISSIONS.ASSIGN_TOKEN_QUOTA} />}>
            <Route path={ROUTE_PATHS.ADMIN_QUOTAS} element={<AdminQuotasPage />} />
          </Route>
          <Route element={<PermissionRoute permission={PERMISSIONS.VIEW_USAGE_ANALYTICS} />}>
            <Route path={ROUTE_PATHS.ADMIN_USAGE} element={<AdminUsagePage />} />
          </Route>
          <Route element={<PermissionRoute permission={PERMISSIONS.VIEW_DEBUG_TRACES} />}>
            <Route path={ROUTE_PATHS.ADMIN_DEBUG} element={<AdminDebugPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={ROUTE_PATHS.CHAT} replace />} />
    </Routes>
  );
};

