import { cn } from "@shared/lib/cn";
import { formatRoleLabel } from "@shared/lib/format";
import { getPendingOutboxCount } from "@shared/lib/offline-db";
import { logoutSession } from "@shared/lib/session";
import { useAuthStore } from "@shared/stores/auth-store";
import type { Permission } from "@shared/types/auth";
import {
  IconArrowsExchange,
  IconCloudUpload,
  IconLayoutDashboard,
  IconLogout,
  IconReceipt2,
  IconUsers,
  IconWallet,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react";
import { type ReactNode, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

interface NavItem {
  to: string;
  label: string;
  icon: typeof IconLayoutDashboard;
  anyOf?: Permission[];
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Ringkasan", icon: IconLayoutDashboard },
  {
    to: "/allocations",
    label: "Dana & Alokasi",
    icon: IconWallet,
    anyOf: ["allocation:view_own", "allocation:view_all"],
  },
  {
    to: "/transactions",
    label: "Buku Kas",
    icon: IconArrowsExchange,
    anyOf: ["allocation:view_own", "allocation:view_all"],
  },
  {
    to: "/outbox",
    label: "Antrean Sync",
    icon: IconCloudUpload,
    anyOf: ["transaction:create"],
  },
  {
    to: "/users",
    label: "Pengguna",
    icon: IconUsers,
    anyOf: ["user:manage"],
  },
];

export function PrivateShell({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [outboxCount, setOutboxCount] = useState(0);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    void getPendingOutboxCount().then(setOutboxCount);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (!user) return null;

  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      !item.anyOf || item.anyOf.some((perm) => user.permissions.includes(perm)),
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col bg-surface border-r border-hairline shrink-0">
        <div className="h-14 px-4 border-b border-hairline flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-ledger-green/10 border border-ledger-green/20 text-ledger-green flex items-center justify-center">
            <IconReceipt2 size={18} stroke={1.8} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">TTA Finance</p>
            <p className="text-[11px] text-muted">Kas Operasional</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition",
                    isActive
                      ? "bg-ink text-white"
                      : "text-muted hover:bg-paper hover:text-ink",
                  )
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={17} stroke={1.8} />
                  {item.label}
                </span>
                {item.to === "/outbox" && outboxCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-ledger-amber text-white font-mono text-[10px] tabular-nums">
                    {outboxCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-hairline space-y-2.5">
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-paper border border-hairline text-[11px]">
            <span className="flex items-center gap-1.5 font-medium">
              {online ? (
                <>
                  <IconWifi size={14} className="text-ledger-green" />
                  Online
                </>
              ) : (
                <>
                  <IconWifiOff size={14} className="text-ledger-amber" />
                  Mode Offline
                </>
              )}
            </span>
            <span className="font-mono text-muted tabular-nums">
              {outboxCount} antre
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{user.full_name}</p>
              <p className="text-[11px] text-muted truncate">
                {formatRoleLabel(user.role)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logoutSession()}
              title="Keluar"
              className="h-8 w-8 rounded-lg border border-hairline hover:bg-rose-50 hover:border-rose-200 hover:text-ledger-red text-muted flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <IconLogout size={16} stroke={1.8} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="md:hidden h-13 px-4 bg-surface border-b border-hairline flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <IconReceipt2 size={18} className="text-ledger-green" />
          <span className="text-sm font-semibold">TTA Finance</span>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-paper border border-hairline text-muted">
            {formatRoleLabel(user.role)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void logoutSession()}
          aria-label="Keluar"
          className="h-8 w-8 rounded-lg border border-hairline text-muted flex items-center justify-center"
        >
          <IconLogout size={16} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-18 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-6">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-hairline grid grid-flow-col auto-cols-fr z-20">
        {visibleNav.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "py-2.5 flex flex-col items-center gap-0.5 text-[10px] font-medium",
                  isActive ? "text-ink" : "text-muted",
                )
              }
            >
              <Icon size={18} stroke={1.8} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
