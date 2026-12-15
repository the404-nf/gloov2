import { contrast, hex } from "../lib/tokens.ts";
import { changeKeys, emptyDraft, get, PUB, releaseFor, resetVal, setVal, type Draft } from "../canvas/model.ts";

/** What Canvas hands over on Open proposal. Without one, the seeded Button change keeps the demo whole. */
export type Proposal = { id: string; draft: Draft; name: string; justification: string; at: number };
export type Viewer = "leandro" | "ana";
export type Conflict = "keep" | "figma" | "ask" | null;
export type Comment = { who: Viewer; text: string; pin?: string };
export type Review = { conflict: Conflict; resolvedBy?: Viewer; approved: boolean; note?: string; released: boolean; releaseWhy?: string; held: string[]; comments: Comment[] };

export const emptyReview = (): Review => ({ conflict: null, approved: false, released: false, held: [], comments: [] });

export function seedProposal(): Proposal {
  let d = setVal(emptyDraft(), "secondary.fill.hover", "color.action.secondary.pressed");
  d = setVal(d, "ghost.fill.hover", "color.action.secondary.hover", "gloo");
  return {
    id: "stronger-hover", draft: d, name: "Stronger hover on Secondary and Ghost", at: 0,
    justification: "Hover on Secondary and Ghost is hard to see in dark mode, and three teams flagged it in Checkout. This makes hover one step stronger in both.",
  };
}

/** Marta changed Ghost hover in Figma; the library sync made it a proposal on the same field. */
export const FIGMA = { key: "ghost.fill.hover", to: "color.surface.raised", who: "Marta" };
export const hasConflict = (p: Proposal) => changeKeys(p.draft).includes(FIGMA.key);

/** The draft as it would merge, after the conflict choice. "Ask" keeps today's value until they agree. */
export function effective(p: Proposal, r: Review): Draft {
  if (!hasConflict(p) || !r.conflict || r.conflict === "keep") return p.draft;
  return r.conflict === "figma" ? { ...p.draft, V: { ...p.draft.V, [FIGMA.key]: FIGMA.to } } : resetVal(p.draft, FIGMA.key);
}
export const canApprove = (p: Proposal, r: Review) => !hasConflict(p) || r.conflict !== null;

/** Lifecycle index: Draft, Proposed, Checks, In review, Merged, Released. */
export const stage = (r: Review) => (r.approved && r.released ? 5 : r.approved ? 4 : 3);

/** Ghost's edge vanishes on hover when its hover fill is the same color as its edge. */
export function edgeLost(d: Draft): boolean {
  const f = get(d.V, "ghost", "fill.hover"), b = get(d.V, "ghost", "border");
  if (!f || !b || b === "none" || f === "transparent") return false;
  return contrast(hex(f, "light", "default"), hex(b, "light", "default")) < 1.1;
}

/** Field label, the state it shows, and the published value it replaces. */
export function describe(key: string) {
  const [v, ...rest] = key.split("."); const f = rest.join(".");
  const label: Record<string, string> = { "fill.default": "Fill", "fill.hover": "Hover fill", "fill.pressed": "Pressed fill", text: "Label color", border: "Edge", radius: "Radius", gap: "Icon gap", name: "Name", deprecated: "Deprecated" };
  const state = f === "fill.hover" ? "hover" : f === "fill.pressed" ? "pressed" : "default";
  return { v, f, label: label[f] ?? `Inset, ${f.split(".")[1]}`, state: state as "hover" | "pressed" | "default", from: PUB[key] ?? PUB[`base.${f}`] ?? "inherited" };
}

// ---------- release ----------
export type Kind = "Major" | "Minor" | "Patch" | "Docs only";
export type Item = { id: string; object: string; ver: string; kind: Kind; title: string; by: string; approvedBy: string };
export const OTHER_ITEMS: Item[] = [
  { id: "inp", object: "Input", ver: "1.8.1", kind: "Patch", title: "Placeholder contrast fixed in Rua dark", by: "Marta", approvedBy: "Leandro" },
  { id: "tok", object: "Tokens", ver: "", kind: "Minor", title: "New primitive brasa.600 for Ginga Joga", by: "Joga team", approvedBy: "Leandro" },
  { id: "doc", object: "Card", ver: "", kind: "Docs only", title: "Usage rules rewritten, 2 new must rules", by: "Docs agent for Marta", approvedBy: "Ana" },
];
export function buttonItem(p: Proposal): Item {
  const major = releaseFor(p.draft).includes("major");
  return { id: "btn", object: "Button", ver: major ? "3.0.0" : "2.4.0", kind: major ? "Major" : "Minor", title: p.name, by: "Leandro", approvedBy: "Ana" };
}
/** Gloo proposes the smallest version that is honest about what is inside. Raise only, never lower. */
export function nextVersion(items: Item[], held: string[], from = "5.2.0"): string {
  const [M, m, pt] = from.split(".").map(Number);
  const inc = items.filter((i) => !held.includes(i.id));
  if (inc.some((i) => i.kind === "Major")) return `${M + 1}.0.0`;
  if (inc.some((i) => i.kind === "Minor")) return `${M}.${m + 1}.0`;
  if (inc.some((i) => i.kind === "Patch")) return `${M}.${m}.${pt + 1}`;
  return from;
}

/** The next release as it stands: what is in it, what is held, its version and kind ("" when nothing can ship). */
export function nextReleaseOf(p: Proposal, r: Review) {
  const btn = r.approved ? buttonItem(p) : null;
  const items: Item[] = [...(btn ? [btn] : []), ...OTHER_ITEMS];
  const inc = items.filter((i) => !r.held.includes(i.id));
  const v = nextVersion(items, r.held);
  const kind: "" | "major" | "minor" | "patch" = v === "5.2.0" ? "" : v.endsWith(".0.0") ? "major" : v.endsWith(".0") ? "minor" : "patch";
  return { btn, items, inc, v, kind };
}
