import type { AuthResponse } from "@choremon/api";
import { create } from "zustand";

interface AuthState {
  user: AuthResponse | null;
  accessToken: string | null; // in-memory only
  isBootstrapped: boolean;
  setUser: (user: AuthResponse | null) => void;
  setToken: (token: string | null) => void;
  setBootstrapped: (v: boolean) => void;
  logout: () => void;
}

// Minimal, side-effect free store. No API calls here.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isBootstrapped: false,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ accessToken: token }),
  setBootstrapped: (v) => set({ isBootstrapped: v }),
  logout: () => set({ user: null, accessToken: null }),
}));
