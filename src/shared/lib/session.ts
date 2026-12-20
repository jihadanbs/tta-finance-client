import { useAuthStore } from "@shared/stores/auth-store";
import type { AuthTokensResponse } from "@shared/types/auth";
import { API_BASE_URL } from "./http-base";
import { purgeAllOfflineDataOnLogout } from "./offline-db";
import {
  clearRefreshToken,
  loadRefreshToken,
  saveRefreshToken,
} from "./secure-storage";

const PROACTIVE_REFRESH_BUFFER_MS = 90_000;

let inFlightRefresh: Promise<string | null> | null = null;
let refreshTimerId: number | null = null;

function clearScheduledRefresh() {
  if (refreshTimerId !== null) {
    window.clearTimeout(refreshTimerId);
    refreshTimerId = null;
  }
}

function scheduleProactiveRefresh(expiresInSec: number) {
  clearScheduledRefresh();
  const delayMs = Math.max(
    15_000,
    expiresInSec * 1000 - PROACTIVE_REFRESH_BUFFER_MS,
  );
  refreshTimerId = window.setTimeout(() => {
    void refreshSessionSingleFlight();
  }, delayMs);
}

export async function applyAuthResponse(
  data: AuthTokensResponse,
): Promise<void> {
  await saveRefreshToken(data.refresh_token);
  useAuthStore
    .getState()
    .setSession(data.access_token, data.expires_in, data.user);
  scheduleProactiveRefresh(data.expires_in);
}

export async function hardResetSession(): Promise<void> {
  clearScheduledRefresh();
  useAuthStore.getState().clearSession();
  await Promise.allSettled([
    clearRefreshToken(),
    purgeAllOfflineDataOnLogout(),
  ]);
}

export async function refreshSessionSingleFlight(): Promise<string | null> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    const refreshToken = await loadRefreshToken();
    if (!refreshToken) {
      useAuthStore.getState().clearSession();
      return null;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          await hardResetSession();
        }
        return null;
      }

      const data = (await res.json()) as AuthTokensResponse;
      await applyAuthResponse(data);
      return data.access_token;
    } catch {
      return null;
    }
  })().finally(() => {
    inFlightRefresh = null;
  });

  return inFlightRefresh;
}

export async function bootstrapSession(): Promise<void> {
  useAuthStore.getState().setBootstrapping(true);
  try {
    await refreshSessionSingleFlight();
  } finally {
    useAuthStore.getState().setBootstrapping(false);
  }
}

export function attachVisibilityRefreshListener(): () => void {
  const onWake = () => {
    if (document.visibilityState !== "visible") return;
    const { accessToken, expiresAtMs } = useAuthStore.getState();
    if (!accessToken || !expiresAtMs) return;

    if (expiresAtMs - Date.now() <= PROACTIVE_REFRESH_BUFFER_MS) {
      void refreshSessionSingleFlight();
    }
  };

  document.addEventListener("visibilitychange", onWake);
  window.addEventListener("online", onWake);
  return () => {
    document.removeEventListener("visibilitychange", onWake);
    window.removeEventListener("online", onWake);
  };
}

export async function logoutSession(): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  await hardResetSession();
}
