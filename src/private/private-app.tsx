import { DashboardPage } from "@private/features/dashboard";
import { PermissionGuard } from "@private/layout/permission-guard";
import { PrivateShell } from "@private/layout/private-shell";
import { Navigate, Route, Routes } from "react-router-dom";

function SectionStub({ title }: { title: string }) {
  return (
    <div className="bg-surface border border-hairline rounded-xl p-6">
      <h1 className="text-base font-semibold text-ink">{title}</h1>
      <p className="text-xs text-muted mt-1">
        Siap dihubungkan ke endpoint backend di tahap berikutnya.
      </p>
    </div>
  );
}

export function PrivateApp() {
  return (
    <PrivateShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/allocations"
          element={<SectionStub title="Dana & Alokasi (Case 1, 2, 3)" />}
        />
        <Route
          path="/transactions"
          element={<SectionStub title="Buku Kas & Nota" />}
        />
        <Route
          path="/outbox"
          element={
            <PermissionGuard
              anyOf={["transaction:create"]}
              fallback={<Navigate to="/" replace />}
            >
              <SectionStub title="Antrean Sync Offline (SQLite)" />
            </PermissionGuard>
          }
        />
        <Route
          path="/users"
          element={
            <PermissionGuard
              anyOf={["user:manage"]}
              fallback={<Navigate to="/" replace />}
            >
              <SectionStub title="Manajemen Pengguna" />
            </PermissionGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PrivateShell>
  );
}
