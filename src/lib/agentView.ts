import { useSyncExternalStore } from "react";

/** Agent view, one switch for the whole prototype: it stays on while you move between pages until you turn it off.
 *  Stored like the rest, so Reset prototype turns it off. */
const KEY = "gloo-prototype:agentView";
const load = () => { try { return localStorage.getItem(KEY) === "true"; } catch { return false; } };
let on = typeof localStorage === "undefined" ? false : load();
const subs = new Set<() => void>();
export function setAgentView(v: boolean) {
  on = v;
  try { localStorage.setItem(KEY, String(v)); } catch { /* private mode */ }
  subs.forEach((f) => f());
}
export function useAgentView(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => on, () => false);
  return [v, setAgentView];
}
