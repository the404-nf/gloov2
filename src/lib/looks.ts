import { useSyncExternalStore } from "react";

/** Light, dark, or the computer's choice. One store, so the sidebar switch and Your account agree. Reset prototype clears it. */
export type Looks = "light" | "dark" | "system";
const KEY = "gloo-prototype:appearance";
const media = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
const load = (): Looks => { try { const s = localStorage.getItem(KEY); const v = s ? (JSON.parse(s) as Looks) : "light"; return v === "dark" || v === "system" ? v : "light"; } catch { return "light"; } };
let looks = load();
const subs = new Set<() => void>();
export const resolve = (l: Looks, systemDark: boolean): "light" | "dark" => (l === "system" ? (systemDark ? "dark" : "light") : l);
const mode = () => resolve(looks, !!media?.matches);
const apply = () => { if (typeof document !== "undefined") document.documentElement.dataset.mode = mode(); };
apply();
media?.addEventListener("change", () => { apply(); subs.forEach((f) => f()); });
export function setLooks(l: Looks) {
  looks = l;
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* private mode */ }
  apply(); subs.forEach((f) => f());
}
export function useLooks() {
  const l = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => looks);
  return { looks: l, mode: resolve(l, !!media?.matches), setLooks };
}
