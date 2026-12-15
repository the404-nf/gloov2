import { useSyncExternalStore } from "react";
import { reach, START, type Story } from "./story.ts";

/** Shared story state for the agent side, persisted like the rest. Reset prototype clears it. */
const KEY = "gloo-prototype:agentStory";
const load = (): Story => { try { const s = localStorage.getItem(KEY); return s ? { ...START, ...(JSON.parse(s) as Partial<Story>) } : START; } catch { return START; } };
let state = load();
const subs = new Set<() => void>();
function set(next: Story) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  subs.forEach((f) => f());
}

export function useStory() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  return {
    story: s,
    reach: (step: number) => set(reach(state, step)),
    update: (p: Partial<Story>) => set({ ...state, ...p }),
  };
}
