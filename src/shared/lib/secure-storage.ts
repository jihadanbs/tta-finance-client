import { invoke } from "@tauri-apps/api/core";

const DEV_FALLBACK_KEY = "tta_dev_refresh_token";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function saveRefreshToken(token: string): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("auth_save_refresh_token", { token });
    return;
  }
  sessionStorage.setItem(DEV_FALLBACK_KEY, token);
}

export async function loadRefreshToken(): Promise<string | null> {
  if (isTauriRuntime()) {
    return invoke<string | null>("auth_load_refresh_token");
  }
  return sessionStorage.getItem(DEV_FALLBACK_KEY);
}

export async function clearRefreshToken(): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("auth_clear_refresh_token");
    return;
  }
  sessionStorage.removeItem(DEV_FALLBACK_KEY);
}
