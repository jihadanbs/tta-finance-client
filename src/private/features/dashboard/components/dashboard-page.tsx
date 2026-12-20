import { formatRoleLabel } from "@shared/lib/format";
import { isTauriRuntime } from "@shared/lib/secure-storage";
import { refreshSessionSingleFlight } from "@shared/lib/session";
import { useAuthStore } from "@shared/stores/auth-store";
import { IconRefresh } from "@tabler/icons-react";
import { useState } from "react";

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const expiresAtMs = useAuthStore((s) => s.expiresAtMs);
  const [refreshing, setRefreshing] = useState(false);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-hairline">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-ink">
            Halo, {user.full_name}
          </h1>
          <p className="text-xs text-muted mt-0.5">
            {formatRoleLabel(user.role)} · {user.email}
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={async () => {
            setRefreshing(true);
            try {
              await refreshSessionSingleFlight();
            } finally {
              setRefreshing(false);
            }
          }}
          className="h-9 px-3 rounded-lg border border-hairline bg-surface hover:bg-paper text-xs font-medium text-ink inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <IconRefresh
            size={15}
            className={refreshing ? "animate-spin" : undefined}
          />
          Rotasi Token
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-surface border border-hairline rounded-xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Vault Sesi
          </p>
          <p className="mt-1.5 text-sm font-semibold text-ink">
            {isTauriRuntime() ? "OS Keyring Aktif" : "Browser Dev Mode"}
          </p>
        </div>

        <div className="bg-surface border border-hairline rounded-xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Access Token Berlaku Hingga
          </p>
          <p className="mt-1.5 text-sm font-mono font-semibold text-ink tabular-nums">
            {expiresAtMs
              ? new Date(expiresAtMs).toLocaleTimeString("id-ID")
              : "-"}
          </p>
        </div>

        <div className="bg-surface border border-hairline rounded-xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Hak Akses Aktif
          </p>
          <p className="mt-1.5 text-sm font-mono font-semibold text-ink tabular-nums">
            {user.permissions.length} permission
          </p>
        </div>
      </div>

      <section className="bg-surface border border-hairline rounded-xl p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted mb-3">
          Matriks Permission
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {user.permissions.map((perm) => (
            <span
              key={perm}
              className="px-2 py-0.5 rounded border border-hairline bg-paper font-mono text-[11px] text-ink"
            >
              {perm}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
