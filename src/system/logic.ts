// Small pieces of logic behind the system pages, kept apart so they can be tested.
import type { CmpRow, Comp, Issue } from "../data/system.ts";
import type { Mode } from "../lib/tokens.ts";
import { hay, norm } from "../i18n/t.ts";

/** Health: 100 minus the points each open issue takes. */
export const score = (issues: Issue[]) => 100 - issues.reduce((n, i) => n + i.pts, 0);

/** The bar: one dark part for the score, one amber part per lost point group, striped once someone acted on it.
 *  At 100 it is one green part. */
export type Seg = { kind: "ok" | "full" | "lost" | "fixing"; flex: number; title?: string };
export function healthBar(issues: Issue[], acted: number[]): Seg[] {
  const s = score(issues);
  if (s === 100) return [{ kind: "full", flex: 100 }];
  return [{ kind: "ok", flex: s }, ...issues.map((x, i) => ({ kind: acted.includes(i) ? "fixing" as const : "lost" as const, flex: x.pts, title: `${x.title}, ${x.pts} points` }))];
}

/** "Remind" only after a day of waiting. A seeded proposal (at 0) has waited since Tuesday. */
export const DAY = 24 * 60 * 60 * 1000;
export const canRemind = (at: number, now: number) => at === 0 || now - at >= DAY;

/** Search as you type, on the name and the one line. Groups with no match drop out. */
export function findComponents<G extends { items: Comp[] }>(groups: G[], q: string): G[] {
  const t = norm(q.trim());
  if (!t) return groups;
  return groups.map((g) => ({ ...g, items: g.items.filter((c) => hay(c.name, c.sub).includes(t)) })).filter((g) => g.items.length > 0);
}

/** Compare themes: each cell is the value a theme uses, or "Same" when it matches Roda. */
export type Cell = { label: string; same: boolean; color?: string };
export type CmpOut = { title: string; differ: number; rows: { name: string; path: string; differs: boolean; cells: Cell[] }[] };
export function compare(groups: { title: string; rows: CmpRow[] }[], mode: Mode, read: (path: string, mode: Mode, theme: string) => string): CmpOut[] {
  const ids = ["default", "joga", "rua"];
  return groups.map((g) => {
    const rows = g.rows.map((r) => {
      const vals = r.values ?? (ids.map((t) => read("color." + r.path, mode, t)) as [string, string, string]);
      const cells = vals.map((v, i) => ({ label: v, same: i > 0 && v === vals[0], color: r.values ? undefined : "color." + r.path }));
      return { name: r.name, path: r.path, differs: cells.some((c, i) => i > 0 && !c.same), cells };
    });
    return { title: g.title, differ: rows.filter((r) => r.differs).length, rows };
  });
}

/** Decisions: search on the title, what it is about and who decided. "About" kinds must all match. A subject narrows to one thing. */
export function findDecisions<D extends { title: string; about: string[]; by: string; kinds: string[] }>(list: D[], q: string, kinds: string[], subject?: string): D[] {
  const t = norm(q.trim());
  return list.filter((d) => (!t || hay(d.title, ...d.about, `decided by ${d.by}`).includes(t))
    && kinds.every((k) => d.kinds.includes(k)) && (!subject || d.about.some((a) => a.toLowerCase() === subject.toLowerCase())));
}

/** Newest first, in months. No counts. */
export function byMonth<D extends { date: string }>(list: D[]): { month: string; items: D[] }[] {
  const out: { month: string; items: D[] }[] = [];
  for (const d of [...list].sort((a, b) => b.date.localeCompare(a.date))) {
    const m = new Date(d.date + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const g = out.find((x) => x.month === m);
    if (g) g.items.push(d); else out.push({ month: m, items: [d] });
  }
  return out;
}
export const shortDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const longDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Three soft syntax tones: comments, text in quotes, keywords. Everything else is plain. */
export type Tok = { t: string; k?: "c" | "s" | "k" };
const RX = /(\/\*[\s\S]*?\*\/|\/\/.*|#.*)|('(?:[^'\\\n])*'|"(?:[^"\\\n])*"|`[^`]*`)|\b(import|from|export|const|type|let|var|public|struct|return|some|undefined|string|boolean|true|false)\b/g;
export function tokenize(code: string): Tok[] {
  const out: Tok[] = []; let i = 0; let m: RegExpExecArray | null;
  RX.lastIndex = 0;
  while ((m = RX.exec(code))) {
    if (m.index > i) out.push({ t: code.slice(i, m.index) });
    out.push({ t: m[0], k: m[1] ? "c" : m[2] ? "s" : "k" });
    i = RX.lastIndex;
  }
  if (i < code.length) out.push({ t: code.slice(i) });
  return out;
}
