import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PERMISSIONS, ROUTE_PATHS } from "@/config";
import { AuthProvider } from "@/context";
import { PermissionRoute, ProtectedRoute } from "./guards";

it("redirects anonymous users to login", () => {
  render(
    <AuthProvider initialRole={null}>
      <MemoryRouter initialEntries={[ROUTE_PATHS.CHAT]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path={ROUTE_PATHS.CHAT} element={<div>Chat</div>} />
          </Route>
          <Route path={ROUTE_PATHS.LOGIN} element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );

  expect(screen.getByText("Login")).toBeInTheDocument();
});

it("redirects users without permission away from admin routes", () => {
  render(
    <AuthProvider initialRole="basic_user">
      <MemoryRouter initialEntries={[ROUTE_PATHS.ADMIN_USERS]}>
        <Routes>
          <Route element={<PermissionRoute permission={PERMISSIONS.MANAGE_USERS} />}>
            <Route path={ROUTE_PATHS.ADMIN_USERS} element={<div>Admin users</div>} />
          </Route>
          <Route path={ROUTE_PATHS.CHAT} element={<div>Chat</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );

  expect(screen.getByText("Chat")).toBeInTheDocument();
});

