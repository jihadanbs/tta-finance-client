import {
  API_BASE_URL,
  ApiError,
  extractErrorCode,
  extractErrorMessage,
  parseErrorBody,
} from "@shared/lib/http-base";
import { refreshSessionSingleFlight } from "@shared/lib/session";
import { useAuthStore } from "@shared/stores/auth-store";

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const execute = async (token: string | null) => {
    const headers = new Headers(init.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (
      init.body &&
      !(init.body instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  };

  let token = useAuthStore.getState().accessToken;
  const expiresAtMs = useAuthStore.getState().expiresAtMs;
  if (token && expiresAtMs && expiresAtMs - Date.now() <= 15_000) {
    token = (await refreshSessionSingleFlight()) ?? token;
  }

  let res = await execute(token);

  if (res.status === 401) {
    const refreshed = await refreshSessionSingleFlight();
    if (refreshed) {
      res = await execute(refreshed);
    }
  }

  if (!res.ok) {
    const body = await parseErrorBody(res);
    throw new ApiError(
      res.status,
      extractErrorMessage(body, `Request gagal (${res.status})`),
      body,
      extractErrorCode(body),
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
