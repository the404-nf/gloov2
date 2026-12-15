import { typed } from "../i18n/t.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { CanvasHint } from "./CanvasHint.tsx";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { Chip } from "../components/Chip.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { Select } from "../components/Select.tsx";
import { useToast } from "../components/Toast.tsx";
import { usePersisted } from "../lib/persist.ts";
import { label, short, type Mode } from "../lib/tokens.ts";
import { themes } from "../data/elos.ts";
import * as M from "./model.ts";
import { CanvasStage, type View } from "./CanvasStage.tsx";
import { CheckIcon, Inspector, type Edit, type Part, type Sel } from "./Inspector.tsx";
import { ProposeSheet, RequestSheet } from "./Sheets.tsx";
import { AgentMark, Chat } from "./Chat.tsx";
import "./canvas.css";

const PARTS: [Part, string, string][] = [["lead", "Leading icon", "M4 8.5l2.5 2.5L12 5.5"], ["label", "Label", "M4 4.5h8M8 4.5v8"], ["trail", "Trailing icon", "M3 8h10M9 4l4 4-4 4"]];

/** Canvas: the whole window, one component, a private draft. Opened by Propose change. */
export function Canvas({ theme: appTheme, story, onExit, onProposed }: { theme: string; story?: "destructive"; onExit: () => void; onProposed: (d: M.Draft, name: string, justification: string) => void }) {
  const toast = useToast();
  const [d, setD] = usePersisted<M.Draft>(story ? `canvas-${story}` : "canvas-draft", story ? M.destructiveDraft() : M.emptyDraft());
  const hist = useRef<M.Draft[]>([]), fut = useRef<M.Draft[]>([]), dragging = useRef(false);
  const [, force] = useState(0);
  const [saved, setSaved] = useState("Saved");
  const savedT = useRef(0);
  const [sel, setSel] = useState<Sel>({ v: story ? "v1" : "secondary", part: "container", state: story ? "default" : "hover", size: "md" });
  const [view, setView] = useState<View>("focus");
  const [mode, setMode] = useState<Mode>("light");
  const [theme, setTheme] = useState(appTheme);
  const [viewAs, setViewAs] = useState("none");
  const [ltab, setLtab] = useState<"structure" | "changes" | "chat">("structure");
  const [props, setProps] = useState({ lead: true, trail: false });
  const [req, setReq] = useState<{ ctx: M.Ctx; key: string; q: string } | null>(null);
  const [propose, setPropose] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [lw, setLw] = useState(264);

  const commit = useCallback((next: M.Draft | ((p: M.Draft) => M.Draft), push = true) => {
    setD((prev) => {
      const n = typeof next === "function" ? next(prev) : next;
      if (n === prev) return prev;
      if (push && !dragging.current) { hist.current.push(prev); if (hist.current.length > 60) hist.current.shift(); fut.current = []; }
      return n;
    });
    setSaved("Saving"); clearTimeout(savedT.current); savedT.current = window.setTimeout(() => setSaved("Saved"), 500);
  }, [setD]);
  const undo = () => { const p = hist.current.pop(); if (!p) return; fut.current.push(d); setD(p); force((x) => x + 1); };
  const redo = () => { const n = fut.current.pop(); if (!n) return; hist.current.push(d); setD(n); force((x) => x + 1); };
  const edit: Edit = {
    set: (key, t) => commit((p) => M.setVal(p, key, t)),
    reset: (key) => commit((p) => M.resetVal(p, key)),
    begin: () => { hist.current.push(d); fut.current = []; dragging.current = true; },
    end: () => { dragging.current = false; force((x) => x + 1); },
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test((document.activeElement as HTMLElement)?.tagName)) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  const name = d.nameOwn ? d.name : M.suggestName(d);
  // The name Gloo suggests is stored in English and shown in the reader's language.
  const shownName = d.nameOwn ? d.name : typed(name);
  const ck = M.checks(d); const own = ck.filter((c) => c.own && c.k === "no").length; const notes = ck.filter((c) => c.k === "wa").length;
  const n = M.changeCount(d);
  const touched = new Set(Object.keys(d.by).map((k) => k.split(".")[0]));
  const vname = (v: string) => (v === "base" ? "Base" : M.variants(d).find((x) => x[0] === v)?.[1] ?? v);
  const changedV = (v: string) => Object.keys(d.by).some((k) => k.startsWith(v + ".")) || M.isNew(d, v);
  const sn = M.STATES.find((s) => s[0] === sel.state)![1];
  const scope = sel.v === "base"
    ? <>Editing <b>Base</b>. Radius and gap reach <b>every variant</b> that hasn't overridden them. Inset reaches <b>size {sel.size}</b> in every variant.</>
    : ["focus", "disabled", "loading"].includes(sel.state)
      ? <>Viewing <b>{vname(sel.v)} · {sn}</b>. This state reuses the default fill, so its look is set by Base and principles. Pick Default, Hover or Pressed to change colors.</>
      : <>Editing <b>{vname(sel.v)}</b>. Fill reaches <b>{sn.toLowerCase()} only</b>, label and edge reach <b>all states</b>, inset reaches <b>size {sel.size}</b>.</>;

  const addVariant = () => { const from = sel.v === "base" ? "primary" : sel.v; let id = ""; commit((p) => { const [nd, nid] = M.addVariant(p, from); id = nid; return nd; }); setTimeout(() => { setSel({ v: id, state: "default", part: "container", size: sel.size }); }, 0); toast("Subtle added. It inherits shape, inset and rules from Base. Set its colors on the right."); };
  const delVariant = (id: string) => { const nm = d.V[`${id}.name`]; commit((p) => M.deleteVariant(p, id)); if (sel.v === id) setSel({ ...sel, v: "primary", part: "container" }); toast(`${nm} deleted. Undo brings it back.`); };
  const rename = (id: string, nm: string) => { const r = M.renameVariant(d, id, nm); if (typeof r === "string") { toast(r); force((x) => x + 1); } else commit(r); };

  return (
    <div className="cnv">
      <header className="tbar">
        <Button variant="quiet" size="sm" leadingIcon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 4L6 8l4 4" /></svg>} onClick={onExit} title="Back to Button"><span className="hide-m">Button</span></Button>
        <span className="tsep hide-m" />
        <div className="ttl">
          <input value={shownName} placeholder="Untitled change" aria-label="Change name" spellCheck={false} size={Math.max(14, shownName.length + 1)}
            onChange={(e) => commit((p) => ({ ...p, name: e.target.value, nameOwn: !!e.target.value.trim() }), false)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
          <small>{story ? `New variant of Button. ${saved}.` : `${saved} · from v2.3.0`}</small>
        </div>
        <span className="hide-m"><Badge>Private draft</Badge></span>
        <Button variant="quiet" size="sm" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!hist.current.length} onClick={undo} leadingIcon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4L2.5 6.5 5 9" /><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7" /></svg>} />
        <Button variant="quiet" size="sm" aria-label="Redo" title="Redo" disabled={!fut.current.length} onClick={redo} leadingIcon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4l2.5 2.5L11 9" /><path d="M13.5 6.5H6a3.5 3.5 0 0 0 0 7h3" /></svg>} />
        <span className="tsep hide-m" />
        <span className="muted t-caption hide-m nowrap">{n ? `${n} change${n > 1 ? "s" : ""} · ${touched.has("base") ? "all variants" : `${touched.size} variant${touched.size > 1 ? "s" : ""}`} · 14 places` : "No changes"}</span>
        <div className="rel">
          <button className="checks" data-bad={own > 0 || undefined} onClick={() => setChecksOpen(!checksOpen)} aria-expanded={checksOpen}>
            <CheckIcon k={own ? "no" : "ok"} />{own ? `${own} must fails` : `Checks pass${notes ? ` · ${notes} note${notes > 1 ? "s" : ""}` : ""}`}
          </button>
          {checksOpen && <div className="chkpop" onPointerDown={(e) => e.stopPropagation()}>
            <div className="tkpop-h"><b>Checks on this draft</b><small>Principles guide you here and gate the proposal. Only what this draft makes worse can block it.</small></div>
            <div className="plist">{ck.map((c) => <div key={c.t}><span className={`ck-${c.k}`}><CheckIcon k={c.k} /></span><span>{c.t}<br /><span className="muted pl-d">{c.d}</span></span><span className="reach">{c.lvl}</span></div>)}</div>
          </div>}
        </div>
        <Button variant="primary" size="sm" onClick={() => setPropose(true)}>Review and propose</Button>
      </header>
      <CanvasHint />

      <div className="cbody" style={{ ["--lw" as string]: `${lw}px` }} onPointerDown={() => checksOpen && setChecksOpen(false)}>
        <aside className="cpanel cpanel-l">
          <Resizer w={lw} setW={setLw} />
          <div className="ptabs" role="tablist">
            <button role="tab" aria-selected={ltab === "structure"} onClick={() => setLtab("structure")}>Structure</button>
            <button role="tab" aria-selected={ltab === "changes"} onClick={() => setLtab("changes")}>Changes {n > 0 && <span className="ct">{n}</span>}</button>
            <button role="tab" aria-selected={ltab === "chat"} onClick={() => setLtab("chat")}><Icon name="spark" size={14} />Chat</button>
          </div>
          {ltab === "structure" && <div className="pscroll">
            <div className="grp">Variants<span className="reach">inherit from Base</span></div>
            <div className="vlist">
              <button className="vrow" data-on={sel.v === "base" || undefined} onClick={() => setSel({ ...sel, v: "base", part: "container" })}>
                <span className="mk mk-base"><Icon name="layers" size={12} /></span><span className="vrow-n">Base<small>Shape, inset, rules</small></span>{changedV("base") && <i className="cd" />}
              </button>
              {M.variants(d).map(([v, nm]) => {
                const ov = ["padX.xs", "padX.sm", "padX.md", "padX.lg", "radius", "gap"].filter((f) => d.V[`${v}.${f}`] !== undefined).length;
                const fill = M.get(d.V, v, "fill.default"), border = M.get(d.V, v, "border"), txt = M.get(d.V, v, "text");
                return (
                  <button key={v} className="vrow vrow-in" data-on={sel.v === v || undefined} onClick={() => setSel({ ...sel, v, part: "container" })}>
                    <span className="mk" data-mode={mode} data-ds-theme={theme} style={{ background: fill && fill !== "transparent" ? `var(--${fill.replace(/\./g, "-")})` : "transparent", color: txt ? `var(--${txt.replace(/\./g, "-")})` : undefined, boxShadow: border && border !== "none" ? `inset 0 0 0 1px var(--${border.replace(/\./g, "-")})` : undefined }}>Aa</span>
                    <span className="vrow-n"><span>{nm}{M.isNew(d, v) && <span className="newt">new</span>}</span><small>{M.isNew(d, v) ? "New in this draft" : M.isDeprecated(d, v) ? "Deprecated in this draft" : ov ? `${ov} override${ov > 1 ? "s" : ""}` : "Colors only"}</small></span>
                    {changedV(v) && <i className="cd" title="Changed in this draft" />}
                  </button>
                );
              })}
            </div>
            <Button className="addv" variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} onClick={addVariant}>Add a variant</Button>
            <div className="grp">Inside the button<span className="reach">auto layout, left to right</span></div>
            <div className="vlist">
              {PARTS.map(([p, l, path]) => {
                const off = (p === "lead" && !props.lead) || (p === "trail" && !props.trail);
                return <button key={p} className="prow" data-on={sel.part === p || undefined} data-off={off || undefined} onClick={() => { setSel({ ...sel, part: p, state: sel.state === "loading" ? "default" : sel.state }); setView("focus"); }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d={path} /></svg>{l}<span className="prow-t">{p === "label" ? "text" : off ? "hidden" : "shown"}</span></button>;
              })}
              <button className="prow" data-on={sel.part === "spinner" || undefined} onClick={() => { setSel({ ...sel, part: "spinner", state: "loading" }); setView("focus"); }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="4.5" strokeDasharray="20 8" /></svg>Spinner<span className="prow-t">Spinner 1.4</span></button>
            </div>
            {sel.v !== "base" && <div className="inh"><b>{vname(sel.v)}</b> inherits shape, inset and gap from Base. Base locks height, label style, focus and the disabled rule.</div>}
          </div>}
          {ltab === "changes" && <div className="pscroll chg">
            {n === 0 && <p className="empty">No changes yet. Everything you or Gloo change in this draft shows up here, one line each, so it reads like the proposal it will become.</p>}
            {d.newV.map(([id]) => <div key={id} className="citem"><div className="citem-h"><span>New variant</span><Button variant="quiet" size="xs" onClick={() => delVariant(id)}>Delete</Button></div><div className="row"><Chip>{d.V[`${id}.name`]}</Chip><span className="muted">from Base</span></div><div className="citem-by"><span className="av-s">L</span>Leandro</div></div>)}
            {M.changeKeys(d).map((k) => {
              const [v, ...f] = k.split("."); const ff = f.join(".");
              const fl: Record<string, string> = { "fill.default": "Fill, default", "fill.hover": "Fill, hover", "fill.pressed": "Fill, pressed", text: "Label color", border: "Edge", radius: "Radius", gap: "Icon gap", name: "Name", deprecated: "Deprecated" };
              const old = M.PUB[k] ?? M.PUB[`base.${ff}`] ?? "inherited";
              const sh = (t: string) => (t.startsWith("color.") ? short(t) : label(t));
              return <div key={k} className="citem"><div className="citem-h"><span>{vname(v)} · {fl[ff] ?? `Inset, ${ff.split(".")[1]}`}</span><button className="rs" title="Revert this change" aria-label="Revert" onClick={() => edit.reset(k)}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4L2.5 6.5 5 9" /><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7" /></svg></button></div>
                <div className="row"><Chip strike>{sh(old)}</Chip>→<Chip>{sh(d.V[k])}</Chip></div>
                <div className="citem-by">{d.by[k] === "gloo" ? <><AgentMark />Gloo for Leandro</> : <><span className="av-s">L</span>Leandro</>}</div></div>;
            })}
            {d.pend.map((p) => <div key={p.name} className="citem citem-pend"><div className="citem-h"><span>Token request</span><Badge tone="warning">With DesignOps</Badge></div><div className="row"><Chip>{label(p.name)}</Chip><span className="muted">{p.px}px, {p.lane}</span></div><div className="citem-by"><span className="av-s">L</span>Leandro · the proposal waits for it</div></div>)}
          </div>}
          {ltab === "chat" && <Chat d={d} mode={mode} theme={theme} context={[`Button / ${vname(sel.v)}`, sel.state, sel.size]} setEditing={setEditing}
            apply={(k, t) => commit((p) => M.setVal(p, k, t, "gloo"))} revert={(k) => edit.reset(k)}
            show={(v, s) => { setSel({ ...sel, v, state: s as M.State, part: "container" }); setView("focus"); }}
            request={() => setReq({ ctx: "padX", key: "base.padX.sm", q: "10" })} />}
        </aside>

        <section className="cstage">
          <div className="stool">
            <Segmented label="View" value={view} onChange={setView} options={[{ value: "focus", label: "Focus" }, { value: "all", label: "All variants" }, { value: "compare", label: "Compare" }]} />
            <span className="tool-sp" />
            <span className="g-select-l">Mode <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} /></span>
            <Select label="Theme" value={theme} onChange={setTheme} options={themes.map((t) => ({ value: t.id, label: t.name }))} />
            <Select label="View as" value={viewAs} onChange={setViewAs} options={[{ value: "none", label: "Everyone" }, { value: "deut", label: "Deuteranopia" }, { value: "prot", label: "Protanopia" }, { value: "achro", label: "Achromatopsia" }, { value: "blur", label: "Low vision" }]} />
          </div>
          <div className="cv2"><CanvasStage d={d} sel={sel} setSel={setSel} view={view} mode={mode} theme={theme} viewAs={viewAs} props={props} edit={edit} /></div>
          {editing && <div className="agentbar"><Icon name="spark" size={14} />Gloo is editing your draft</div>}
          <div className="sfoot">
            <span className="sfoot-l">State</span>
            <Segmented label="State" value={sel.state} onChange={(s) => setSel({ ...sel, state: s })} options={M.STATES.map(([v, l]) => ({ value: v, label: l }))} />
            <span className="sfoot-l">Size</span>
            <Segmented label="Size" value={sel.size} onChange={(s) => setSel({ ...sel, size: s })} options={M.SIZES.map((s) => ({ value: s.id, label: String(s.h) }))} />
            <p className="scope">{scope}</p>
          </div>
        </section>

        <aside className="cpanel cpanel-r">
          {M.isNew(d, sel.v) && <VariantDiff d={d} v={sel.v} />}
          <Inspector d={d} sel={sel} setSel={setSel} mode={mode} theme={theme} props={props} setProps={setProps} edit={edit}
            onRename={rename} onDelete={delVariant} onDeprecate={(v) => commit((p) => M.toggleDeprecated(p, v))} onRequest={(ctx, key, q) => setReq({ ctx, key, q })} />
        </aside>
      </div>

      <RequestSheet req={req} onClose={() => setReq(null)} onSend={(p, use) => { commit((prev) => M.requestToken(prev, p, use ? req!.key : undefined)); setReq(null); toast(`Request for ${label(p.name)} sent to DesignOps. Your draft uses it as pending.`); }} />
      <ProposeSheet open={propose} d={d} name={name} onClose={() => setPropose(false)} onPropose={(j) => { setPropose(false); onProposed(d, name || "Untitled change", j); }} />
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id="f-deut"><feColorMatrix type="matrix" values="0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0" /></filter>
        <filter id="f-prot"><feColorMatrix type="matrix" values="0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0" /></filter>
      </svg>
    </div>
  );
}

const HUMAN: Record<string, string> = { "color.action.danger.background": "Danger action", "color.action.danger.foreground": "Text on danger" };
/** On a new variant: only what it changes from Base, and what Base keeps (handoff 9). */
function VariantDiff({ d, v }: { d: M.Draft; v: string }) {
  const diff = M.differs(d, v);
  const waits = diff.some((x) => x.pending);
  return (
    <div className="vdiff">
      <div className="isec"><div className="isec-t"><b>Differs from Base</b></div>
        <dl className="vdl">{diff.map((x) => <div key={x.field}><dt>{x.field}</dt><dd>{HUMAN[x.token] ?? short(x.token)}{x.pending && ". A token still in request."}</dd></div>)}</dl></div>
      <div className="isec"><div className="isec-t"><b>Kept from Base</b></div>
        <dl className="vdl">
          <div><dt>Height, corner, label style</dt><dd>Locked by Base</dd></div>
          <div><dt>Focus ring</dt><dd>Locked by the principle “Everyone can use it”</dd></div>
        </dl>
        <p className="vnote">A variant shows only what it changes. {waits ? "It can be proposed now, and it waits for its token." : "It can be proposed now."}</p></div>
    </div>
  );
}

function Resizer({ w, setW }: { w: number; setW: (n: number) => void }) {
  const clamp = (n: number) => Math.max(220, Math.min(440, n));
  return <div className="rsz" role="separator" aria-orientation="vertical" aria-label="Resize panel" tabIndex={0} title="Drag to resize"
    onDoubleClick={() => setW(264)}
    onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setW(clamp(w + (e.key === "ArrowRight" ? 16 : -16))); } }}
    onPointerDown={(e) => {
      e.preventDefault(); const el = e.currentTarget; el.setPointerCapture(e.pointerId); el.dataset.on = "1"; const x = e.clientX, w0 = w;
      const mv = (ev: PointerEvent) => setW(clamp(w0 + ev.clientX - x));
      const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); delete el.dataset.on; };
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up);
    }} />;
}
