import { useSyncExternalStore } from "react";

/** Versions of an item (handoff 19). The current version is what the page shows; an earlier or the next version
 *  shows the whole page as it was or will be, read only; compare is always against the current.
 *  The words are Version, Draft and Proposal. A draft is never a version. */

/** One change a version brought: what it is, its value before, its value after. */
export type Change = [label: string, before: string, after: string];
export type Ver = { v: string; date: string; line: string; changes?: Change[] };
export type NextVer = Ver & { into: string; when: string };
export type VersionSet = {
  /** "Version 2.3.0" for an item with its own number, "Roda 5.2.0" for one that follows Roda's. */
  own: boolean;
  current: Ver;
  next?: NextVer;
  /** Newest first. */
  earlier: Ver[];
};

export type VerView = { mode: "cur" } | { mode: "old"; v: string } | { mode: "next" } | { mode: "cmp"; v: string };
const CUR: VerView = { mode: "cur" };

// The choice does not follow navigation: leaving the page (any hash change) goes back to the current version.
let view: VerView = CUR;
const subs = new Set<() => void>();
export function setVersionView(v: VerView) { view = v; subs.forEach((f) => f()); }
if (typeof window !== "undefined") window.addEventListener("hashchange", () => { if (view.mode !== "cur") setVersionView(CUR); });
export function useVersionView(): [VerView, (v: VerView) => void] {
  const v = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => view, () => CUR);
  return [v, setVersionView];
}

/** The name of a version as the menu shows it. */
export const vname = (s: VersionSet, v: string) => (s.own ? v : `Roda ${v}`);

/** Compare a version (earlier or next) with the current: only what changed, each change once, with the value in that
 *  version and the value now. A version with no recorded changes lists its own line. For an earlier version the changes are those of every version after it, up to the current. */
export function compare(s: VersionSet, v: string): { label: string; then: string; now: string }[] {
  if (s.next && v === s.next.v) return (s.next.changes ?? []).map(([label, before, after]) => ({ label, then: after, now: before }));
  const i = s.earlier.findIndex((x) => x.v === v);
  if (i < 0) return [];
  const between = [s.current, ...s.earlier.slice(0, i)].reverse(); // oldest first, up to the current
  const rows = new Map<string, { label: string; then: string; now: string }>();
  for (const x of between) for (const [label, before, after] of x.changes ?? [[x.line, "Not yet", `Since ${x.v}`] as Change]) {
    const had = rows.get(label);
    rows.set(label, { label, then: had ? had.then : before, now: after });
  }
  return [...rows.values()].filter((r) => r.then !== r.now);
}

/** Semver order, newest first or a comparison. */
export const cmpVer = (a: string, b: string) => {
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
};

/** The version before this one, for items whose earlier numbers are not recorded: patch, then minor, then major. */
export function prevVer(v: string): string {
  const [M, m, p] = v.split(".").map(Number);
  return p > 0 ? `${M}.${m}.${p - 1}` : m > 0 ? `${M}.${m - 1}.0` : `${Math.max(M - 1, 0)}.0.0`;
}

/** A Roda component's versions from its own number and its history lines (newest first): the newest line is what the
 *  current version brought, each older line one version before. At most three earlier versions. */
export function fromHistory(version: string, history: [string, string][]): VersionSet {
  const [first, ...rest] = history.length ? history : [["2 Sep", "First version in Roda"] as [string, string]];
  const earlier: Ver[] = [];
  let v = version;
  const older = rest.length ? rest : [["2 Sep", "First version in Roda"] as [string, string]];
  for (const [date, line] of older.slice(0, 3)) { v = prevVer(v); earlier.push({ v, date, line }); }
  return { own: true, current: { v: version, date: first[0], line: first[1] }, earlier };
}
