import type {
  Badge,
  Child,
  ChildBadge,
  ChildProgressResponse,
  ChoreResponse,
  Reward,
} from "@choremon/api";

export type AssignedChore = ChoreResponse;
export type ChildProgress = ChildProgressResponse;

export interface ParentState {
  children: Child[];
  chores: ChoreResponse[];
  rewards: Reward[];
}

export interface KidState {
  progress: ChildProgressResponse | null;
  choresToday: ChoreResponse[];
  allChores: ChoreResponse[];
  rewards: Reward[];
  badges: ChildBadge[];
  // Server state is managed with React Query; keep UI-only fields here.
}

export type { Badge, Child, ChildBadge, ChoreResponse, Reward };
