import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { label } from "../lib/tokens.ts";
import { allowed, emptyDraft, get, isDeprecated, isNew, pxOf, SIZES, STATES, variants, type Draft, type State } from "./model.ts";
import { Specimen } from "./Specimen.tsx";
import type { Edit, Sel } from "./Inspector.tsx";
import type { Mode } from "../lib/tokens.ts";

export type View = "focus" | "all" | "compare";
const FILTER: Record<string, string> = { none: "none", deut: "url(#f-deut)", prot: "url(#f-prot)", achro: "grayscale(1)", blur: "blur(1.2px)" };
const PUBLISHED = emptyDraft();

export function CanvasStage({ d, sel, setSel, view, mode, theme, viewAs, props, edit }: {
  d: Draft; sel: Sel; setSel: (s: Sel) => void; view: View; mode: Mode; theme: string; viewAs: string; props: { lead: boolean; trail: boolean }; edit: Edit;
}) {
  const surf = (children: ReactNode, cls = "spec") => <div className={cls} data-mode={mode} data-ds-theme={theme} style={{ filter: FILTER[viewAs] }}>{children}</div>;
  if (view === "all") {
    return surf(
      <div className="mx" style={{ gridTemplateColumns: `auto repeat(${STATES.length}, auto)` }}>
        <span />{STATES.map(([, n]) => <span key={n} className="mx-h">{n}</span>)}
        {variants(d).map(([v, n]) => <Row key={v} v={v} n={n} />)}
      </div>,
    );
    function Row({ v, n }: { v: string; n: string }) {
      return <>
        <span className="mx-r" data-dep={isDeprecated(d, v) || undefined}>{n}</span>
        {STATES.map(([s]) => {
          const ch = isNew(d, v) || Object.keys(d.by).some((k) => k.startsWith(v + ".") && (k.includes("fill." + (s === "hover" || s === "pressed" ? s : "default")) || /\.(text|border)$/.test(k)));
          return (
            <button key={s} className="cell" data-on={sel.v === v && sel.state === s || undefined} aria-label={`${n} ${s}`} onClick={() => setSel({ ...sel, v, state: s, part: "container" })}>
              <Specimen d={d} v={v} size={sel.size} state={s} lead={props.lead} trail={props.trail} label="Label" />{ch && <i className="cd" />}
            </button>
          );
        })}
      </>;
    }
  }
  if (view === "compare") {
    const v = sel.v === "base" ? "primary" : sel.v; const nv = isNew(d, v);
    const col = (src: Draft, title: ReactNode, empty: boolean) => (
      <div className="cmp-c" data-mode={mode} data-ds-theme={theme} style={{ filter: FILTER[viewAs] }}>
        <h4>{title}</h4>
        {empty ? <p className="muted">New in this draft</p> : SIZES.map(({ id }) => (
          <div key={id} className="row">{(["default", "hover", "pressed"] as State[]).map((s) => <Specimen key={s} d={src === PUBLISHED ? d : src} V={src.V} v={v} size={id} state={s} lead={props.lead} trail={props.trail} label="Label" />)}</div>
        ))}
      </div>
    );
    return <div className="cmp">{col(PUBLISHED, "Published 2.3.0", nv)}{col(d, "Your draft", false)}</div>;
  }
  return <Focus d={d} sel={sel} setSel={setSel} mode={mode} theme={theme} viewAs={viewAs} props={props} edit={edit} />;
}

type Box = { x: number; y: number; w: number; h: number };
/** One button, large, with its measures and pink handles that walk the token scale. */
function Focus({ d, sel, mode, theme, viewAs, props, edit }: { d: Draft; sel: Sel; setSel: (s: Sel) => void; mode: Mode; theme: string; viewAs: string; props: { lead: boolean; trail: boolean }; edit: Edit }) {
  const box = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<{ b: Box; icon?: Box; label?: Box; trail?: Box; part?: Box } | null>(null);
  const v = sel.v === "base" ? "primary" : sel.v;
  const owner = sel.v === "base" ? "base" : sel.v;
  const k = (sel.size === "lg" ? 2.5 : 3) * (innerWidth < 680 ? 0.6 : 1);
  const state = sel.v === "base" ? "default" : sel.state;
  useLayoutEffect(() => {
    const o = box.current?.getBoundingClientRect(); const b = box.current?.querySelector(".spec-btn");
    if (!o || !b) return;
    const rel = (el: Element | null | undefined): Box | undefined => { if (!el) return; const r = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    const q = (p: string) => b.querySelector(`[data-p=${p}]`);
    setM({ b: rel(b)!, icon: rel(q("lead") ?? q("spinner")), label: rel(q("label")), trail: rel(q("trail")), part: sel.part === "container" ? rel(b) : rel(q(sel.part)) });
  }, [d, sel, props, mode, theme, k]);

  const drag = (kind: "pad" | "rad" | "gap") => (e: React.PointerEvent) => {
    e.preventDefault();
    const field = kind === "pad" ? `padX.${sel.size}` : kind === "rad" ? "radius" : "gap";
    const ctx = kind === "pad" ? "padX" : kind === "rad" ? "radius" : "gap";
    const list = allowed(ctx, d); const key = `${owner}.${field}`;
    const start = Math.max(0, list.indexOf(get(d.V, owner, field) ?? "")); const x = e.clientX, y = e.clientY; let last = start;
    const el = e.currentTarget as HTMLElement; el.setPointerCapture(e.pointerId); el.dataset.drag = "1"; edit.begin();
    const mv = (ev: PointerEvent) => {
      const dx = ev.clientX - x, dy = ev.clientY - y; const dir = kind === "rad" ? (dx + dy) / 2 : kind === "gap" ? dx / 2 : dx;
      const i = Math.max(0, Math.min(list.length - 1, start + Math.round(dir / 18)));
      if (i !== last) { last = i; edit.set(key, list[i]); }
    };
    const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); delete el.dataset.drag; edit.end(); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up);
  };

  const sz = SIZES.find((s) => s.id === sel.size)!;
  const pad = get(d.V, owner, `padX.${sel.size}`)!, gap = get(d.V, owner, "gap")!, rad = get(d.V, owner, "radius")!;
  const px = pxOf(d, pad) * k, gp = pxOf(d, gap) * k, rd = pxOf(d, rad);
  const name = sel.v === "base" ? "Base" : variants(d).find((x) => x[0] === sel.v)?.[1];
  const partName = { container: name, lead: "Leading icon", trail: "Trailing icon", label: "Label", spinner: "Spinner" }[sel.part];
  return (
    <>
      <div className="spec" data-mode={mode} data-ds-theme={theme} style={{ filter: FILTER[viewAs] }}>
        {sel.v === "base" && <p className="muted spec-note">Base is shared by every variant. Shown here as Primary.</p>}
        <div className="focusbox" ref={box}>
          <Specimen d={d} v={v} size={sel.size} state={state} lead={props.lead} trail={props.trail} zoom={k} />
          {m && <>
            {sel.part === "container" && <>
              <i className="ms ms-pad" style={{ left: m.b.x, top: m.b.y, width: px, height: m.b.h }} />
              <i className="ms ms-pad" style={{ left: m.b.x + m.b.w - px, top: m.b.y, width: px, height: m.b.h }} />
              <span className="ml" style={{ left: m.b.x, top: m.b.y + m.b.h + 10 }}>{label(pad)} · {pxOf(d, pad)}</span>
              <span className="hd" title="Inset" onPointerDown={drag("pad")} style={{ left: m.b.x + m.b.w - 5, top: m.b.y + m.b.h / 2 - 11 }} />
              <i className="dimv" style={{ left: m.b.x + m.b.w + 18, top: m.b.y, height: m.b.h }} />
              <span className="ml ml-q" style={{ left: m.b.x + m.b.w + 26, top: m.b.y + m.b.h / 2 - 8 }}>{sz.height.replace("size.", "")} · {sz.h}</span>
              <span className="hd hd-c" title="Radius" onPointerDown={drag("rad")} style={{ left: m.b.x + rd * k * 0.3 - 6, top: m.b.y + rd * k * 0.3 - 6 }} />
              <span className="ml" style={{ left: m.b.x - 8, top: m.b.y - 26, transform: "translateX(-100%)" }}>{label(rad)} · {rd}</span>
            </>}
            {m.icon && (sel.part === "container" || sel.part === "lead") && <>
              <i className="ms ms-gap" style={{ left: m.icon.x + m.icon.w, top: m.b.y + 8, width: gp, height: m.b.h - 16 }} />
              <span className="hd" title="Gap" onPointerDown={drag("gap")} style={{ left: m.icon.x + m.icon.w + gp / 2 - 5, top: m.b.y - 14, height: 14 }} />
              <span className="ml" style={{ left: m.icon.x + m.icon.w + gp / 2, top: m.b.y - 38, transform: "translateX(-50%)" }}>{label(gap)} · {pxOf(d, gap)}</span>
            </>}
            {m.part && <span className="selbox" style={{ left: m.part.x, top: m.part.y, width: m.part.w, height: m.part.h }}><span>{partName}</span></span>}
          </>}
        </div>
      </div>
      {sel.v !== "base" && <div className="hint"><i className="hint-dot" />Drag a pink handle to step through tokens</div>}
    </>
  );
}
