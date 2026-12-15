import { useSyncExternalStore } from "react";

/** The language of Gloo's interface and of Ginga's content. One store, like Looks. Reset prototype clears it.
 *  Portuguese is the default once every part is translated (handoff 17). */
export type Lang = "en" | "pt";
export const DEFAULT_LANG: Lang = "pt";
const KEY = "gloo-prototype:lang";
const load = (): Lang => { try { const s = localStorage.getItem(KEY); const v = s ? (JSON.parse(s) as Lang) : DEFAULT_LANG; return v === "en" || v === "pt" ? v : DEFAULT_LANG; } catch { return DEFAULT_LANG; } };
let lang: Lang = typeof localStorage === "undefined" ? DEFAULT_LANG : load();
const subs = new Set<() => void>();
const apply = () => { if (typeof document !== "undefined") document.documentElement.lang = lang === "pt" ? "pt-BR" : "en"; };
apply();
export const getLang = () => lang;
export function setLang(l: Lang) {
  lang = l;
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* private mode */ }
  apply(); subs.forEach((f) => f());
}
/** For tests: set the language without touching storage. */
export function setLangForTests(l: Lang) { lang = l; }
export function useLang() {
  const l = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => lang);
  return { lang: l, setLang };
}
