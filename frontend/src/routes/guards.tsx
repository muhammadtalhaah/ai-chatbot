import { Navigate, Outlet } from "react-router-dom";
import { hasPermission, ROUTE_PATHS } from "@/config";
import { useAuth } from "@/context";

export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to={ROUTE_PATHS.LOGIN} replace />;
};

export const PermissionRoute = ({ permission }: { permission: string }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  return hasPermission(user.role, permission) ? <Outlet /> : <Navigate to={ROUTE_PATHS.CHAT} replace />;
};

