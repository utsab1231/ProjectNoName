import type { ParentState } from "@/types/stores";
import { create } from "zustand";

// Keep minimal UI-only state in the store. Server state is handled by React Query.
export const useParentStore = create<ParentState>(() => ({
  children: [],
  chores: [],
  rewards: [],
}));
