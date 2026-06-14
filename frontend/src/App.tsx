import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider, Spin } from "antd";
import { ErrorBoundary } from "@/components/shared";
import { AuthProvider, LayoutProvider } from "@/context";
import { AppRoutes } from "@/routes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

export const App = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#245cff",
          borderRadius: 6,
          fontFamily:
            'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LayoutProvider>
            <BrowserRouter>
              <ErrorBoundary>
                <Suspense fallback={<Spin fullscreen />}>
                  <AppRoutes />
                </Suspense>
              </ErrorBoundary>
            </BrowserRouter>
          </LayoutProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ConfigProvider>
  );
};

