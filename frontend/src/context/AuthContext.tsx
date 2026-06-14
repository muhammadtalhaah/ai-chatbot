import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { roleCapabilities } from "@/config";
import { setAccessToken } from "@/services/authSession";
import type { Role, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  capabilities: ReturnType<typeof roleCapabilities>;
  loginAs: (role: Role) => void;
  logout: () => void;
}

const makeDevUser = (role: Role): User => {
  const suffix = role.replace("_user", "");
  return {
    id: `user_${suffix}`,
    email: `${suffix}@example.com`,
    name: `${suffix.charAt(0).toUpperCase()}${suffix.slice(1)} User`,
    role,
    workspaceId: `user_${suffix}`,
    status: "active",
  };
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({
  children,
  initialRole = "admin",
}: {
  children: ReactNode;
  initialRole?: Role | null;
}) => {
  const [user, setUser] = useState<User | null>(() => (initialRole ? makeDevUser(initialRole) : null));

  const loginAs = (role: Role) => {
    const nextUser = makeDevUser(role);
    setUser(nextUser);
    setAccessToken(`dev-${role.replace("_user", "")}`);
  };

  const logout = () => {
    setUser(null);
    setAccessToken("");
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      capabilities: roleCapabilities(user?.role),
      loginAs,
      logout,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
