import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface LayoutContextValue {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const value = useMemo(
    () => ({
      isSidebarOpen,
      toggleSidebar: () => setSidebarOpen((current) => !current),
    }),
    [isSidebarOpen],
  );
  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used inside LayoutProvider");
  }
  return context;
};

