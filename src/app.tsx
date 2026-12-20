import { PublicRoutes } from "@public/public-routes";
import {
  attachVisibilityRefreshListener,
  bootstrapSession,
} from "@shared/lib/session";
import { useAuthStore } from "@shared/stores/auth-store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter } from "react-router-dom";

const PrivateApp = lazy(() =>
  import("@private/private-app").then((m) => ({ default: m.PrivateApp })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Gatekeeper() {
  const user = useAuthStore((s) => s.user);
  const isBootstrapping = useAuthStore((s) => s.isBootstrapping);

  useEffect(() => {
    void bootstrapSession();
    return attachVisibilityRefreshListener();
  }, []);

  if (isBootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-xs text-muted">
        Memulihkan sesi aman...
      </div>
    );
  }

  if (user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-paper" />}>
        <PrivateApp />
      </Suspense>
    );
  }

  return <PublicRoutes />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Gatekeeper />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
