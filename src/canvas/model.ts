// Canvas draft model for Button: published values, a private draft over them, inheritance from Base,
// and the principle checks. Pure functions, so undo is a stack of drafts and the logic is testable.
import { contrast, forUsage, hex, px as tokenPx, has, label, themeIds, themeName, type Mode } from "../lib/tokens.ts";

export const SIZES = [
  { id: "xs", h: 24, height: "size.control.xs", font: 12, type: "type.caption" },
  { id: "sm", h: 32, height: "size.control.sm", font: 13, type: "type.label" },
  { id: "md", h: 40, height: "size.control.md", font: 13, type: "type.label" },
  { id: "lg", h: 48, height: "size.control.lg", font: 14, type: "type.body.default" },
] as const;
export type Size = (typeof SIZES)[number]["id"];
export const STATES = [["default", "Default"], ["hover", "Hover"], ["pressed", "Pressed"], ["focus", "Focus"], ["disabled", "Disabled"], ["loading", "Loading"]] as const;
export type State = (typeof STATES)[number][0];
export const BASE_VARIANTS: [string, string][] = [["primary", "Primary"], ["secondary", "Secondary"], ["ghost", "Ghost"]];

export type Values = Record<string, string>;
export type Who = "you" | "gloo";
export type Pending = { name: string; px: number; ctx: Ctx; lane: "new value" | "new role" };
export type Draft = { V: Values; by: Record<string, Who>; newV: [string, string][]; pend: Pending[]; name: string; nameOwn: boolean; seq: number };

const c = (p: string) => `color.${p}`;
export const PUB: Values = {
  "base.radius": "radius.md", "base.gap": "space.1-5", "base.padX.xs": "space.1-5", "base.padX.sm": "space.2", "base.padX.md": "space.3", "base.padX.lg": "space.4",
  "primary.fill.default": c("action.primary.background"), "primary.fill.hover": c("action.primary.hover"), "primary.fill.pressed": c("action.primary.pressed"), "primary.text": c("action.primary.foreground"), "primary.border": "none",
  "secondary.fill.default": c("action.secondary.background"), "secondary.fill.hover": c("action.secondary.hover"), "secondary.fill.pressed": c("action.secondary.pressed"), "secondary.text": c("text.primary"), "secondary.border": "none",
  "ghost.fill.default": "transparent", "ghost.fill.hover": c("surface.sunken"), "ghost.fill.pressed": c("action.secondary.hover"), "ghost.text": c("text.primary"), "ghost.border": c("border.default"),
 
  "primary.name": "Primary", "secondary.name": "Secondary", "ghost.name": "Ghost",
};
/** The "Add a Destructive Button" story as a draft: one new variant whose fill is a role still in request (handoff 9). */
export function destructiveDraft(): Draft {
  const d = emptyDraft(), id = "v1", f = c("action.danger.background");
  const V = { ...d.V, [`${id}.name`]: "Destructive", [`${id}.fill.default`]: f, [`${id}.fill.hover`]: c("action.danger.hover"), [`${id}.fill.pressed`]: c("action.danger.hover"), [`${id}.text`]: c("action.danger.foreground"), [`${id}.border`]: "none" };
  const by = Object.fromEntries(["fill.default", "fill.hover", "fill.pressed", "text", "border"].map((k) => [`${id}.${k}`, "you" as Who]));
  return { ...d, V, by, newV: [[id, "Destructive"]], pend: [{ name: f, px: 0, ctx: "fill", lane: "new role" }], name: "Add a Destructive Button", nameOwn: true, seq: 1 };
}
/** What a new variant changes from Base, by field. Shape, height, label style and focus stay with Base. */
export function differs(d: Draft, v: string): { field: string; token: string; pending: boolean }[] {
  return ([["Fill", "fill.default"], ["Label", "text"], ["Edge", "border"]] as const)
    .map(([field, f]) => ({ field, token: d.V[`${v}.${f}`] ?? "none", pending: isPending(d, d.V[`${v}.${f}`] ?? "") }))
    .filter((x) => x.token !== "none" && x.token !== "transparent");
}
export const emptyDraft = (): Draft => ({ V: { ...PUB }, by: {}, newV: [], pend: [], name: "", nameOwn: false, seq: 0 });

const SHAPE = /^(padX\.|radius$|gap$)/;
/** A variant's value: its own override, else Base for shape fields. */
export function get(V: Values, v: string, f: string): string | undefined {
  if (v === "base") return V[`base.${f}`];
  return V[`${v}.${f}`] ?? (SHAPE.test(f) ? V[`base.${f}`] : undefined);
}
export const fillField = (s: State) => `fill.${s === "hover" || s === "pressed" ? s : "default"}`;
export const variants = (d: Draft): [string, string][] => [...BASE_VARIANTS, ...d.newV].map(([id, n]) => [id, d.V[`${id}.name`] ?? n]);
export const isNew = (d: Draft, v: string) => d.newV.some((x) => x[0] === v);
export const isDeprecated = (d: Draft, v: string) => d.V[`${v}.deprecated`] === "yes";

// ---------- what each field may be offered (usage context) ----------
export type Ctx = "padX" | "gap" | "radius" | "fill" | "text" | "border";
export const CTX: Record<Ctx, { title: string; kind: "space" | "radius" | "color"; prefix: string; usages: string[]; extra?: string[] }> = {
  padX: { title: "Inset for controls", kind: "space", prefix: "space.", usages: ["control-inset"] },
  gap: { title: "Icon to label", kind: "space", prefix: "space.", usages: ["icon-gap"] },
  radius: { title: "Corners for controls", kind: "radius", prefix: "radius.", usages: ["control-corner"] },
  fill: { title: "Fill behind a label", kind: "color", prefix: "color.", usages: ["control-fill"], extra: ["transparent"] },
  text: { title: "Text on a fill", kind: "color", prefix: "color.", usages: ["control-text"] },
  border: { title: "Edge", kind: "color", prefix: "color.", usages: ["control-edge"], extra: ["none"] },
};
export function allowed(ctx: Ctx, d: Draft): string[] {
  const c = CTX[ctx];
  const list = [...(c.extra ?? []), ...forUsage(c.prefix, c.usages).map((t) => t.path), ...d.pend.filter((p) => p.ctx === ctx).map((p) => p.name)];
  return c.kind === "color" ? list : list.sort((a, b) => pxOf(d, a) - pxOf(d, b));
}
export const pxOf = (d: Draft, t: string) => { const p = d.pend.find((x) => x.name === t); return p ? p.px : has(t) ? tokenPx(t) : 0; };
export const isPending = (d: Draft, t: string) => d.pend.some((p) => p.name === t);

// ---------- edits ----------
export function setVal(d: Draft, key: string, val: string, who: Who = "you"): Draft {
  if (d.V[key] === val) return d;
  const by = { ...d.by };
  if (PUB[key] === val) delete by[key]; else by[key] = who;
  return { ...d, V: { ...d.V, [key]: val }, by };
}
export function resetVal(d: Draft, key: string): Draft {
  const V = { ...d.V }, by = { ...d.by };
  if (PUB[key] !== undefined) V[key] = PUB[key]; else delete V[key];
  delete by[key];
  return { ...d, V, by };
}
export function addVariant(d: Draft, from: string): [Draft, string] {
  const seq = d.seq + 1, id = `v${seq}`;
  const name = variants(d).some(([, n]) => n === "Subtle") ? `New variant ${seq}` : "Subtle";
  const V = { ...d.V, [`${id}.name`]: name }, by = { ...d.by };
  for (const f of ["fill.default", "fill.hover", "fill.pressed", "text", "border"]) { V[`${id}.${f}`] = get(d.V, from, f) ?? "none"; by[`${id}.${f}`] = "you"; }
  if (name === "Subtle") Object.assign(V, { [`${id}.fill.default`]: c("status.accent.background"), [`${id}.fill.hover`]: c("status.accent.background"), [`${id}.fill.pressed`]: c("status.accent.background"), [`${id}.text`]: c("status.accent.foreground"), [`${id}.border`]: "none" });
  return [{ ...d, V, by, newV: [...d.newV, [id, name]], seq }, id];
}
export function deleteVariant(d: Draft, id: string): Draft {
  const strip = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith(id + ".")));
  return { ...d, V: strip(d.V), by: strip(d.by), newV: d.newV.filter((x) => x[0] !== id) };
}
export function renameVariant(d: Draft, id: string, name: string): Draft | string {
  name = name.trim();
  if (!name || name === d.V[`${id}.name`]) return d;
  if (variants(d).some(([x, n]) => x !== id && n.toLowerCase() === name.toLowerCase())) return `There's already a variant called ${name}.`;
  const next = { ...d, V: { ...d.V, [`${id}.name`]: name } };
  return isNew(d, id) ? next : setVal(d, `${id}.name`, name);
}
export const toggleDeprecated = (d: Draft, id: string) => (isDeprecated(d, id) ? resetVal(d, `${id}.deprecated`) : setVal(d, `${id}.deprecated`, "yes"));
export function requestToken(d: Draft, p: Pending, useInKey?: string): Draft {
  const next = { ...d, pend: [...d.pend, p] };
  return useInKey ? setVal(next, useInKey, p.name) : next;
}

/** Changed keys that read as separate changes (a new variant counts once). */
export const changeKeys = (d: Draft) => Object.keys(d.by).filter((k) => !isNew(d, k.split(".")[0]));
export const changeCount = (d: Draft) => changeKeys(d).length + d.newV.length + d.pend.length;

// ---------- contrast and checks ----------
const MODES: Mode[] = ["light", "dark"];
const colorOf = (V: Values, v: string, f: string, mode: Mode, theme: string) => {
  const t = get(V, v, f);
  return !t || t === "transparent" || t === "none" || !has(t) ? null : hex(t, mode, theme);
};
export const labelOn = (V: Values, v: string, s: State, mode: Mode, theme: string) =>
  contrast(colorOf(V, v, "text", mode, theme) ?? "#888888", colorOf(V, v, fillField(s), mode, theme) ?? hex("color.surface.canvas", mode, theme));
export type Worst = { r: number; s: State; theme: string; mode: Mode };
export function worst(V: Values, v: string): Worst {
  let w: Worst = { r: 99, s: "default", theme: "default", mode: "light" };
  for (const s of ["default", "hover", "pressed"] as State[]) for (const theme of themeIds) for (const mode of MODES) {
    const r = labelOn(V, v, s, mode, theme);
    if (r < w.r) w = { r, s, theme, mode };
  }
  return w;
}
export const where = (w: Worst) => `${themeName(w.theme)} ${w.mode}, ${w.s}`;

export type Check = { k: "ok" | "no" | "wa" | "na"; lvl: "must" | "should" | "info"; t: string; d: string; own?: boolean };
export function checks(d: Draft): Check[] {
  const out: Check[] = [];
  // Only what this draft makes worse can block it.
  const fails = variants(d).map(([v, n]) => ({ n, w: worst(d.V, v), p: isNew(d, v) ? { r: 99 } : worst(PUB, v) }))
    .filter((x) => x.w.r < 4.5 && (x.p.r >= 4.5 || x.w.r < x.p.r - 0.01));
  out.push(fails.length
    ? { k: "no", lvl: "must", t: "Label contrast 4.5:1", d: fails.map((f) => `${f.n} ${f.w.r.toFixed(1)} in ${where(f.w)}`).join("; "), own: true }
    : { k: "ok", lvl: "must", t: "Label contrast 4.5:1", d: "Every variant, state, theme and mode" });
  out.push({ k: "wa", lvl: "must", t: "Focus ring stands out from fill", d: "Primary in Joga dark is 1.6:1. Known since 2.2.0, not from this draft, so it does not block." });
  const same = variants(d).filter(([v]) => {
    const a = colorOf(d.V, v, "fill.default", "light", "default"), b = colorOf(d.V, v, "fill.hover", "light", "default");
    return get(d.V, v, "fill.default") === get(d.V, v, "fill.hover") || (!!a && !!b && contrast(a, b) < 1.04);
  });
  out.push(same.length
    ? { k: "wa", lvl: "should", t: "Hover differs from default", d: `${same.map((x) => x[1]).join(", ")} ${same.length > 1 ? "look" : "looks"} the same on hover`, own: true }
    : { k: "ok", lvl: "should", t: "Hover differs from default", d: "All variants" });
  out.push({ k: "ok", lvl: "must", t: "Target at least 24px", d: "Smallest size is control.xs, 24" });
  out.push({ k: "ok", lvl: "must", t: "Tokens only", d: "Canvas cannot set a raw value" });
  if (d.pend.length) out.push({ k: "na", lvl: "info", t: "Waits on a token request", d: `${d.pend.map((p) => label(p.name)).join(", ")} with DesignOps`, own: true });
  return out;
}
export const blocking = (d: Draft) => checks(d).filter((c) => c.own && c.k === "no");

/** Gloo names the change from what is in it, until the person types their own name. */
export function suggestName(d: Draft): string {
  const ks = changeKeys(d);
  const vn = (v: string) => (v === "base" ? "base" : (variants(d).find((x) => x[0] === v)?.[1] ?? v).toLowerCase());
  const vs = [...new Set(ks.map((k) => k.split(".")[0]))].map(vn);
  const f = ks.map((k) => k.split(".").slice(1).join("."));
  const parts: string[] = [];
  if (d.newV.length) parts.push(`add ${d.newV.map(([id]) => d.V[`${id}.name`]).join(" and ")} variant${d.newV.length > 1 ? "s" : ""}`);
  if (vs.length) {
    const what = f.every((x) => x === "fill.hover") ? "stronger hover" : f.every((x) => x.startsWith("fill")) ? "new fills" : f.every((x) => SHAPE.test(x)) ? "spacing" : f.every((x) => x === "name") ? "rename" : "adjust";
    const on = vs.length > 2 ? `${vs.slice(0, 2).join(", ")} and more` : vs.join(" and ");
    parts.push(what === "rename" ? `rename ${on}` : `${what} on ${on}`);
  }
  const n = parts.join(", ");
  return n ? n[0].toUpperCase() + n.slice(1) : "";
}
/** Release type Gloo proposes: renaming a published variant breaks code, so it is major. */
export const releaseFor = (d: Draft) => (changeKeys(d).some((k) => k.endsWith(".name")) ? "Button 3.0.0, major (a variant was renamed)" : "Button 2.4.0, minor");
