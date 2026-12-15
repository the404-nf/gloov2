// Every element Gloo renders passes through here (vite.config aliases react/jsx-runtime to this file).
// Text children and the text attributes of DOM elements are translated at the leaf, so pages need no wrapping.
import * as R from "react/jsx-runtime";
import { tx } from "./t.ts";
import { getLang } from "./lang.ts";

const ATTRS = ["title", "placeholder", "aria-label", "alt", "aria-description"] as const;
type Props = Record<string, unknown> & { children?: unknown };

/** Runs of text and numbers are joined first, so "3" and " proposals wait" translate as one sentence. */
function kids(ch: unknown[]): unknown[] {
  const out: unknown[] = [];
  let run: string | null = null;
  for (const c of ch) {
    if (typeof c === "string" || typeof c === "number") run = (run ?? "") + String(c);
    else { if (run !== null) { out.push(tx(run)); run = null; } out.push(c); }
  }
  if (run !== null) out.push(tx(run));
  return out;
}
/** A component that renders {icon}{children} hands its text on as an array inside the array; that text is translated too. */
const hasText = (c: unknown) => Array.isArray(c) && c.some((x) => typeof x === "string");
const deep = (c: unknown) => (hasText(c) ? kids(c as unknown[]) : c);
/** Code stays in English: a <pre> or <code> block, the highlighted pieces of code (ck-*, tk-*), and any element
 *  marked translate="no" (prop names on the Roda pages). */
const isCodeEl = (type: unknown, props: Props) =>
  props.translate === "no" || type === "pre" || type === "code" || typeof props.className === "string" && /^(ck|tk)-/.test(props.className);
export function fix(type: unknown, props: Props): Props {
  if (getLang() !== "pt" || !props || !(typeof type === "string" || type === R.Fragment) || isCodeEl(type, props)) return props;
  let p = props;
  const ch = props.children;
  if (typeof ch === "string") p = { ...p, children: tx(ch) };
  else if (Array.isArray(ch) && ch.some((c) => typeof c === "string")) {
    const k = kids(ch.map(deep));
    p = { ...p, children: k.length === 1 && typeof k[0] === "string" ? k[0] : k };
  }
  else if (Array.isArray(ch) && ch.some(hasText)) p = { ...p, children: ch.map(deep) };
  if (typeof type === "string") for (const a of ATTRS) {
    const v = props[a];
    if (typeof v === "string") { if (p === props) p = { ...p }; p[a] = tx(v); }
  }
  return p;
}
export const Fragment = R.Fragment;
export const jsx = (type: unknown, props: Props, key?: string) => R.jsx(type as never, fix(type, props), key);
export const jsxs = (type: unknown, props: Props, key?: string) => R.jsxs(type as never, fix(type, props), key);
