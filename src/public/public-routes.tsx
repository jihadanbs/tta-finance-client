import { LoginPage } from "@public/features/login";
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const AdminLoginPage = lazy(() =>
  import("@public/features/admin-login").then((m) => ({
    default: m.AdminLoginPage,
  })),
);

export function PublicRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<div className="min-h-screen bg-paper" />}>
            <AdminLoginPage />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
