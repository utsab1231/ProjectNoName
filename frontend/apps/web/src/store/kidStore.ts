import type { KidState } from "@/types/stores";
import { create } from "zustand";

// Keep minimal UI-only state in the store. Server state is handled by React Query.
export const useKidStore = create<KidState>(() => ({
  progress: null,
  choresToday: [],
  allChores: [],
  rewards: [],
  badges: [],
}));
