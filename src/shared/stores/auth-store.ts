import type { Permission, UserProfile } from "@shared/types/auth";
import { create } from "zustand";

interface AuthState {
  accessToken: string | null;
  expiresAtMs: number | null;
  user: UserProfile | null;
  isBootstrapping: boolean;
  setSession: (
    accessToken: string,
    expiresInSec: number,
    user: UserProfile,
  ) => void;
  clearSession: () => void;
  setBootstrapping: (value: boolean) => void;
  hasPermission: (permission: Permission) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  expiresAtMs: null,
  user: null,
  isBootstrapping: true,

  setSession: (accessToken, expiresInSec, user) =>
    set({
      accessToken,
      expiresAtMs: Date.now() + expiresInSec * 1000,
      user,
      isBootstrapping: false,
    }),

  clearSession: () =>
    set({
      accessToken: null,
      expiresAtMs: null,
      user: null,
      isBootstrapping: false,
    }),

  setBootstrapping: (value) => set({ isBootstrapping: value }),

  hasPermission: (permission) => {
    const user = get().user;
    return user ? user.permissions.includes(permission) : false;
  },
}));
