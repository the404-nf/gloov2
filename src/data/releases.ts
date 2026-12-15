import { hay, norm } from "../i18n/t.ts";
// Releases list. Handoff 10. Demo content: versions, lines and dates are invented.
// A release fills by itself as proposals merge. Nobody creates one by hand.

export type RelKind = "major" | "minor" | "patch";
export type Release = {
  version: string; line: string; date: string; year: number; kind: RelKind;
  /** What is inside, so "Find a change" finds more than the line. */
  keys: string;
  changed: string[]; do: string; notOn?: string[];
  note?: string; route?: string;
};

export const released: Release[] = [
  { version: "5.2.0", line: "Controls take their corner from the theme", date: "4 Nov", year: 2026, kind: "minor", keys: "corner radius button input", changed: ["component.button 2.3.0", "component.input 1.9.0", "token.radius.control"], do: "nothing, the token carries it", notOn: ["ios"], note: "iOS has not shipped it yet" },
  { version: "5.1.2", line: "Focus ring is easier to see in Ginga Joga", date: "21 Oct", year: 2026, kind: "patch", keys: "focus ring contrast kids", changed: ["token.focus.ring"], do: "nothing" },
  { version: "5.1.1", line: "Menu moves with the arrow keys again", date: "9 Oct", year: 2026, kind: "patch", keys: "menu keyboard arrow", changed: ["component.menu 3.0.1"], do: "nothing" },
  { version: "5.1.0", line: "Card gains a quiet variant", date: "30 Sep", year: 2026, kind: "minor", keys: "card quiet variant", changed: ["component.card 2.2.0"], do: "nothing, the variant is optional" },
  { version: "5.0.0", line: "Popover replaces Tooltip", date: "2 Sep", year: 2026, kind: "major", keys: "tooltip popover removed deprecated", changed: ["component.popover 1.0.0", "component.tooltip deprecated"], do: "move Tooltip to Popover before 6.0.0", note: "Major. Tooltip is deprecated." },
  { version: "4.8.0", line: "Two new steps in the spacing scale", date: "11 Aug", year: 2026, kind: "minor", keys: "spacing scale space", changed: ["token.space.1-5", "token.space.3-5"], do: "nothing" },
  { version: "4.7.0", line: "Input shows its error under the field", date: "14 Jul", year: 2026, kind: "minor", keys: "input error message form", changed: ["component.input 1.8.0"], do: "nothing" },
  { version: "4.6.1", line: "Dialog keeps the focus inside again", date: "23 Jun", year: 2026, kind: "patch", keys: "dialog focus trap keyboard", changed: ["component.dialog 2.0.1"], do: "nothing" },
  { version: "4.6.0", line: "Toast for short confirmations", date: "2 Jun", year: 2026, kind: "minor", keys: "toast confirmation new component", changed: ["component.toast 1.0.0"], do: "nothing" },
  { version: "4.0.0", line: "Dark mode for every theme", date: "3 Nov", year: 2025, kind: "major", keys: "dark mode theme variation", changed: ["token.* dark values"], do: "read semantic tokens only, primitives do not change with the mode" },
  { version: "3.9.0", line: "Select can search its options", date: "6 Oct", year: 2025, kind: "minor", keys: "select search options", changed: ["component.select 2.1.0"], do: "nothing" },
  { version: "3.8.0", line: "Chip for filters", date: "8 Sep", year: 2025, kind: "minor", keys: "chip filter new component", changed: ["component.chip 1.0.0"], do: "nothing" },
  { version: "3.7.2", line: "Button label no longer wraps", date: "18 Aug", year: 2025, kind: "patch", keys: "button label wrap", changed: ["component.button 2.0.2"], do: "nothing" },
  { version: "3.7.1", line: "Card border shows in high contrast", date: "4 Aug", year: 2025, kind: "patch", keys: "card border high contrast", changed: ["component.card 2.0.1"], do: "nothing" },
  { version: "3.7.0", line: "Badge counts up to 99", date: "14 Jul", year: 2025, kind: "minor", keys: "badge count", changed: ["component.badge 1.2.0"], do: "nothing" },
];
/** Older releases the prototype counts but does not list. */
export const unlisted: Record<number, number> = { 2025: 8 };
/** How many rows a year shows before "N more". */
export const SHOWN = 6;

/** Search what is inside a release, not only its line: "radius" finds 5.2.0. */
export function findReleases(list: Release[], q: string) {
  const t = norm(q.trim());
  return list.filter((r) => !t || hay(`roda ${r.version}`, r.line, r.keys ?? "", ...r.changed).includes(t));
}

/** Years, newest first, each with its releases and the count it shows in the heading. */
export function byYear(list: Release[]) {
  const years = [...new Set(list.map((r) => r.year))].sort((a, b) => b - a);
  return years.map((y) => {
    const items = list.filter((r) => r.year === y);
    return { year: y, items, count: items.length + (unlisted[y] ?? 0) };
  });
}

const cmp = (a: string, b: string) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

/** What an agent gets when it asks what changed since the version it knows. */
export function changesSince(list: Release[], since: string, current: string, next?: string) {
  const rs = list.filter((r) => cmp(r.version, since) > 0).sort((a, b) => cmp(b.version, a.version));
  return `ask: gloo_changes since=${since}
current: roda ${current}${next ? `\nnext: ${next}` : ""}
releases:
${rs.map((r) => `  - version: ${r.version}          # ${r.kind}, ${r.date}
    summary: ${r.line}
    changed: [${r.changed.join(", ")}]
    do: ${r.do}${r.notOn ? `\n    not_on: [${r.notOn.join(", ")}]` : ""}`).join("\n")}`;
}
