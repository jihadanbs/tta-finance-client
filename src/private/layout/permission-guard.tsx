import { useAuthStore } from "@shared/stores/auth-store";
import type { Permission } from "@shared/types/auth";
import type { ReactNode } from "react";

interface PermissionGuardProps {
  anyOf: Permission[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGuard({
  anyOf,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const allowed = anyOf.some((perm) => user.permissions.includes(perm));
  return allowed ? children : fallback;
}
