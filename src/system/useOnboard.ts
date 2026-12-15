import { useSyncExternalStore } from "react";
import type { StartState, Who } from "../data/onboarding.ts";
import { people as basePeople } from "../data/system.ts";
import { useReview } from "../review/useReview.ts";
import { useTeam } from "./useTeam.ts";

/** Who just came in (through setup or the join page), "Start here" per person, and the Canvas hint per person.
 *  Persisted like the rest, so Reset prototype brings all of it back. */
type State = { as: Who | null; start: Record<string, StartState>; hint: Record<string, boolean> };
const KEY = "gloo-prototype:onboarding";
const START: State = { as: null, start: {}, hint: {} };
const load = (): State => { try { const s = localStorage.getItem(KEY); return s ? { ...START, ...(JSON.parse(s) as Partial<State>) } : START; } catch { return START; } };
let state = load();
const subs = new Set<() => void>();
function set(next: State) { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } subs.forEach((f) => f()); }

/** Someone came in through setup or the join page: they see "Start here" fresh. */
export function arrive(w: Who) { set({ ...state, as: w, start: { ...state.start, [w.name]: { done: [], hidden: false } } }); }

export function useOnboard() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  const { viewer } = useReview();
  const { team } = useTeam();
  const viewerName = viewer === "ana" ? "Ana Lima" : "Leandro Gravallos";
  const m = team.find((p) => p.name === viewerName) ?? basePeople.find((p) => p.name === viewerName)!;
  const viewing: Who = { name: m.name, role: m.role ?? "Reader", looks: m.looks };
  const who = s.as ?? viewing;
  const st = s.start[who.name] ?? { done: [], hidden: false };
  const put = (p: Partial<StartState>, leave = false) => set({ ...state, as: leave ? null : state.as, start: { ...state.start, [who.name]: { ...st, ...p } } });
  return {
    who, st,
    /** Someone other than the viewer came in through the join page: nothing of the viewer's waits on them. */
    guest: !!s.as && s.as.name !== viewing.name,
    markDone: (id: string, all: string[]) => { const done = [...new Set([...st.done, id])]; put({ done }, all.every((x) => done.includes(x))); },
    hide: () => put({ hidden: true }, true),
    hintSeen: !!s.hint[who.name],
    seeHint: () => set({ ...state, hint: { ...state.hint, [who.name]: true } }),
  };
}
