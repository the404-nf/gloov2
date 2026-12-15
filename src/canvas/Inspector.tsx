import { useState, type ReactNode } from "react";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { cssVar, label, short, themeName } from "../lib/tokens.ts";
import { allowed, checks, CTX, get, isDeprecated, isNew, isPending, labelOn, PUB, pxOf, SIZES, STATES, variants, worst, where, type Ctx, type Draft, type Size, type State } from "./model.ts";
import { StepSlider } from "./StepSlider.tsx";
import { TokenPicker } from "./TokenPicker.tsx";
import type { Mode } from "../lib/tokens.ts";

export type Part = "container" | "lead" | "label" | "trail" | "spinner";
export type Sel = { v: string; part: Part; state: State; size: Size };
export type Edit = { set: (key: string, t: string) => void; reset: (key: string) => void; begin: () => void; end: () => void };

const LOCK = {
  height: "Base ties height to the size scale, so every control in a row lines up.",
  type: "Base ties the label style to the size.",
  focus: "Principle P2, focus is always visible (must). Owned by DesignOps.",
  disabled: "Base sets the disabled rule for every variant: 40% opacity, no hover.",
};
const LockIcon = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>;
const ResetIcon = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4L2.5 6.5 5 9" /><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7" /></svg>;
export const CheckIcon = ({ k }: { k: "ok" | "no" | "wa" | "na" }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {k === "ok" && <path d="M3.5 8.5l3 3 6-7" />}{k === "no" && <><circle cx="8" cy="8" r="5.5" /><path d="M6 6l4 4M10 6l-4 4" /></>}
    {k === "wa" && <><path d="M8 2.5l6 11H2z" /><path d="M8 7v2.5M8 11.5h0" /></>}{k === "na" && <><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.5" /></>}
  </svg>
);

function Sec({ title, reach, children }: { title: string; reach: string; children: ReactNode }) {
  return <div className="isec"><div className="isec-t"><b>{title}</b><span className="reach">{reach}</span></div>{children}</div>;
}
const FocusLinks = () => <span className="why lk-links"><a href="#/foundations">Edit focus.ring in Foundations</a> · <a href="#/principles">Open P2</a><br />Changes there reach every control and go through DesignOps.</span>;
function Lock({ lab, val, px, why, links }: { lab: string; val: string; px?: number; why: string; links?: ReactNode }) {
  return (
    <div className="fld"><span className="fld-l">{lab}</span>
      <div className="fld-x"><span className="tf" data-lock><span className="tf-n">{val}</span>{px !== undefined && <span className="tf-px">{px}</span>}</span><span className="lk" title="Locked"><LockIcon /></span></div>
      <span className="why">{why}</span>{links}</div>
  );
}
function Toggle({ lab, on, set }: { lab: string; on: boolean; set: (v: boolean) => void }) {
  return <div className="tg"><span>{lab}</span><button className="sw2" role="switch" aria-checked={on} aria-label={lab} onClick={() => set(!on)} /></div>;
}

export function Inspector({ d, sel, setSel, mode, theme, props, setProps, edit, onRename, onDelete, onDeprecate, onRequest }: {
  d: Draft; sel: Sel; setSel: (s: Sel) => void; mode: Mode; theme: string; props: { lead: boolean; trail: boolean }; setProps: (p: { lead: boolean; trail: boolean }) => void;
  edit: Edit; onRename: (v: string, n: string) => void; onDelete: (v: string) => void; onDeprecate: (v: string) => void; onRequest: (ctx: Ctx, key: string, q: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const { v } = sel; const isB = v === "base";
  const vn = isB ? "Base" : variants(d).find((x) => x[0] === v)?.[1] ?? v;
  const sz = SIZES.find((s) => s.id === sel.size)!;
  const sn = STATES.find((s) => s[0] === sel.state)![1];
  const pn = { container: null, lead: "Leading icon", trail: "Trailing icon", label: "Label", spinner: "Spinner" }[sel.part];
  const fs = sel.state === "hover" || sel.state === "pressed" ? sel.state : "default";

  const tokF = (lab: string, ctx: Ctx, f: string) => {
    const key = isB ? `base.${f}` : `${v}.${f}`;
    const val = get(d.V, isB ? "base" : v, f) ?? "none";
    const shape = /^(padX|radius|gap)/.test(f);
    const isOv = !isB && shape && d.V[key] !== undefined;
    const ch = d.by[key]; const pend = isPending(d, val); const c = CTX[ctx];
    const list = allowed(ctx, d);
    const shown = c.kind === "color" ? short(val) : label(val);
    return (
      <div className="fld" data-ov={isOv || ch ? "" : undefined}>
        <span className="fld-l">{ch && <i className="cd" title="Changed in this draft" />}{lab}</span>
        <div className="fld-x rel">
          <button className="tf" data-pending={pend || undefined} aria-haspopup="listbox" onClick={() => setOpen(open === key ? null : key)}>
            {c.kind === "color" && (val === "transparent" || val === "none" ? <span className="tk-sw tk-none" /> : <span className="tk-sw" data-mode={mode} data-ds-theme={theme} style={{ background: cssVar(val) }} />)}
            <span className="tf-n">{shown}</span>{c.kind !== "color" && <span className="tf-px">{pxOf(d, val)}</span>}<Icon name="down" />
          </button>
          {(isOv || ch) && <button className="rs" title={isOv ? "Back to Base" : "Revert"} aria-label="Revert" onClick={() => edit.reset(key)}><ResetIcon /></button>}
          {open === key && <TokenPicker d={d} mode={mode} theme={theme} ctx={ctx} current={val} onClose={() => setOpen(null)} onPick={(t) => { edit.set(key, t); setOpen(null); }} onRequest={(q) => { setOpen(null); onRequest(ctx, key, q); }} />}
        </div>
        {!isB && shape && <span className="why">{isOv ? "Overrides Base" : "From Base"}{pend ? " · requested, pending" : ""}</span>}
        {(isB || !shape) && pend && <span className="why">Requested token, pending DesignOps</span>}
        {c.kind !== "color" && <StepSlider label={lab} list={list} value={val} pending={(t) => isPending(d, t)} onChange={(t) => edit.set(key, t)} onDragStart={edit.begin} onDragEnd={edit.end} />}
        {(ctx === "text" || (ctx === "fill" && f.endsWith(fs))) && <Contrast />}
      </div>
    );
  };
  const Contrast = () => {
    const r = labelOn(d.V, v, sel.state, mode, theme); const w = worst(d.V, v);
    return (
      <div className="cr">{r >= 4.5 ? <span>{r.toFixed(1)}:1</span> : <Badge tone="danger">{r.toFixed(1)}:1</Badge>}here ·{" "}
        {w.r < 4.5 ? <><Badge tone="danger">{w.r.toFixed(1)}:1</Badge> {where(w)}</> : <>worst {w.r.toFixed(1)}:1, {themeName(w.theme)} {w.mode}</>}</div>
    );
  };

  let body: ReactNode;
  if (sel.part === "spinner") body = (
    <Sec title="Spinner" reach="nested component">
      <div className="pinfo">Spinner is its own component, used here at 16px in the label color. Changes to it go through Spinner, so the 9 other places that use it stay in step.</div>
      <Button variant="ghost" size="sm">Open Spinner</Button>
    </Sec>
  );
  else if (sel.part === "label") body = <>
    <Sec title="Label" reach={isB ? "every variant" : "all states"}>
      {isB ? <p className="why why-block">Each variant sets its own label color.</p> : tokF("Color", "text", "text")}
      <Lock lab="Style" val={sz.type.replace("type.", "")} px={sz.font} why={LOCK.type} />
    </Sec>
    <Sec title="Content" reach="per use"><p className="why why-block">Written where Button is used, not here. The contract says: a verb, 1 to 3 words.</p></Sec>
  </>;
  else if (sel.part === "lead" || sel.part === "trail") {
    const on = props[sel.part];
    body = <>
      {!on && <div className="pinfo">{pn} is hidden in the preview. Turn it on to see it.</div>}
      <Sec title="Properties" reach="boolean prop"><Toggle lab={pn!} on={on} set={(x) => setProps({ ...props, [sel.part]: x })} /></Sec>
      <Sec title="Icon" reach="every variant">
        <Lock lab="Size" val={sel.size === "xs" ? "icon.sm" : "icon.md"} px={sel.size === "xs" ? 12 : 16} why="Set by size." />
        <Lock lab="Color" val="follows label" why="Icons take the label color so they never drift apart." />
        {tokF("Gap", "gap", "gap")}
      </Sec>
    </>;
  } else body = <>
    <Sec title="Properties" reach="boolean props, preview">
      <Toggle lab="Leading icon" on={props.lead} set={(x) => setProps({ ...props, lead: x })} />
      <Toggle lab="Trailing icon" on={props.trail} set={(x) => setProps({ ...props, trail: x })} />
      <p className="why why-block">Both are in the contract. Here they switch the preview; each place that uses Button sets its own.</p>
    </Sec>
    <Sec title="Layout" reach={`size ${sel.size}, ${isB ? "every variant" : vn}`}>
      <Lock lab="Height" val={sz.height.replace("size.", "")} px={sz.h} why={LOCK.height} />
      {tokF("Inset", "padX", `padX.${sel.size}`)}
      {tokF("Icon gap", "gap", "gap")}
    </Sec>
    <Sec title="Shape" reach={isB ? "every variant" : vn}>{tokF("Radius", "radius", "radius")}</Sec>
    {isB ? <Sec title="Rules" reach="every variant"><Lock lab="Focus" val="focus.ring, 2px" why={LOCK.focus} links={<FocusLinks />} /><Lock lab="Disabled" val="40% opacity" why={LOCK.disabled} /></Sec>
      : ["focus", "disabled", "loading"].includes(sel.state)
        ? <Sec title="Fill" reach={sn.toLowerCase()}><Lock lab="Fill" val="same as default" why={sel.state === "focus" ? LOCK.focus : sel.state === "disabled" ? LOCK.disabled : "Loading keeps the default fill and swaps the icon for Spinner."} />{sel.state === "focus" && <Lock lab="Ring" val="focus.ring, 2px" why="Set by the principle, the same on every control." links={<FocusLinks />} />}</Sec>
        : <>
          <Sec title="Fill" reach={`${sn.toLowerCase()} only`}>{tokF("Fill", "fill", `fill.${fs}`)}</Sec>
          <Sec title="Edge" reach="all states">{tokF("Edge", "border", "border")}</Sec>
          <Sec title="Label" reach="all states">{tokF("Color", "text", "text")}</Sec>
        </>}
  </>;

  const renamed = !isB && !isNew(d, v) && d.by[`${v}.name`];
  return (
    <div className="insp">
      <div className="ihead">
        <div className="ipath">Button<span>/</span>{pn ? <><button className="ipath-up" onClick={() => setSel({ ...sel, part: "container" })}>{vn}</button><span>/</span><b>{pn}</b></> : <b>{vn}</b>}</div>
        {isB ? <h3 className="t-title-3">Base</h3> : <input key={v + vn} className="vname" defaultValue={vn} aria-label="Variant name" spellCheck={false}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.currentTarget.value = vn; e.currentTarget.blur(); } }}
          onBlur={(e) => onRename(v, e.currentTarget.value)} />}
        <div className="row">
          <span className="muted t-caption">{!isB ? `${sn}, ` : ""}{sel.size}, {sz.h}</span>{isDeprecated(d, v) && <Badge tone="warning">Deprecated</Badge>}
          <span className="row-end">{!isB && (isNew(d, v)
            ? <Button variant="quiet" size="xs" onClick={() => onDelete(v)}>Delete variant</Button>
            : <Button variant="quiet" size="xs" onClick={() => onDeprecate(v)}>{isDeprecated(d, v) ? "Undo deprecation" : "Deprecate"}</Button>)}</span>
        </div>
        {renamed && <p className="why why-block">Renaming a published variant breaks code that uses {PUB[`${v}.name`]}. This makes the release major.</p>}
        {isDeprecated(d, v) && <p className="why why-block">Stays available with a warning until the next major release. Agents stop offering it.</p>}
      </div>
      {body}
      <Sec title="Principles" reach="checked as you edit">
        <div className="plist">{checks(d).filter((c) => c.lvl !== "info").map((c) => (
          <div key={c.t}><span className={`ck-${c.k}`}><CheckIcon k={c.k} /></span><span>{c.t}{c.k !== "ok" && <><br /><span className="muted pl-d">{c.d}</span></>}</span><span className="reach">{c.lvl}</span></div>
        ))}</div>
      </Sec>
    </div>
  );
}
