import type { AuthResponse } from "@choremon/api";
import { create } from "zustand";

interface AuthState {
  user: AuthResponse | null;
  accessToken: string | null;
  isBootstrapped: boolean;
  setUser: (user: AuthResponse | null) => void;
  setToken: (token: string | null) => void;
  setBootstrapped: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isBootstrapped: false,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ accessToken: token }),
  setBootstrapped: (value) => set({ isBootstrapped: value }),
  logout: () => set({ user: null, accessToken: null }),
}));
