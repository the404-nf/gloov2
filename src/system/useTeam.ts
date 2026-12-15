import { useSyncExternalStore } from "react";
import { agentsOf, emptyTeam, teamOf, type TeamState } from "../data/team.ts";

/** Invites, role changes, removals and added agents, persisted like the rest. Reset prototype clears it. */
const KEY = "gloo-prototype:team";
const load = (): TeamState => { try { const s = localStorage.getItem(KEY); return s ? { ...emptyTeam(), ...(JSON.parse(s) as Partial<TeamState>) } : emptyTeam(); } catch { return emptyTeam(); } };
let state = load();
const subs = new Set<() => void>();
function set(next: TeamState) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  subs.forEach((f) => f());
}

export function useTeam() {
  const t = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  return { t, team: teamOf(t), agents: agentsOf(t), update: (f: (t: TeamState) => TeamState) => set(f(state)) };
}
/** The time on the clock, for a line added to the record now. */
export const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
