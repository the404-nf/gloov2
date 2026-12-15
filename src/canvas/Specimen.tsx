import type { CSSProperties } from "react";
import { cssVar, has } from "../lib/tokens.ts";
import { fillField, get, pxOf, SIZES, type Draft, type Size, type State, type Values } from "./model.ts";

const color = (t: string | undefined) => (!t || t === "transparent" || t === "none" ? undefined : has(t) ? cssVar(t) : "var(--color-gray-400)");
const Check = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3 3 7-7" /></svg>;
const Arrow = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;

/** Button drawn from draft values: every value is a token, colors as CSS variables so mode and theme follow
 *  the surrounding stage. `zoom` scales it for the Focus view. */
export function Specimen({ d, V = d.V, v, size, state, lead = true, trail = false, label = "Publish", zoom }: {
  d: Draft; V?: Values; v: string; size: Size; state: State; lead?: boolean; trail?: boolean; label?: string; zoom?: number;
}) {
  const sz = SIZES.find((s) => s.id === size)!;
  const border = color(get(V, v, "border"));
  const ic = size === "xs" ? 12 : 16;
  const style: CSSProperties = {
    height: sz.h, padding: `0 ${pxOf(d, get(V, v, `padX.${size}`) ?? "")}px`, gap: pxOf(d, get(V, v, "gap") ?? ""), borderRadius: pxOf(d, get(V, v, "radius") ?? ""),
    fontSize: sz.font, lineHeight: "16px", background: color(get(V, v, fillField(state))) ?? "transparent", color: color(get(V, v, "text")),
    boxShadow: border ? `inset 0 0 0 1px ${border}` : undefined, zoom,
    outline: state === "focus" ? "2px solid var(--color-focus-ring)" : undefined, outlineOffset: state === "focus" ? 2 : undefined, opacity: state === "disabled" ? 0.4 : undefined,
  };
  return (
    <span className="spec-btn" data-p="container" style={style}>
      {state === "loading" ? <span className="spec-spin" data-p="spinner" style={{ width: ic, height: ic }} /> : lead && <span data-p="lead" style={{ width: ic, height: ic }}><Check /></span>}
      <span data-p="label">{label}</span>
      {trail && <span data-p="trail" style={{ width: ic, height: ic }}><Arrow /></span>}
    </span>
  );
}
