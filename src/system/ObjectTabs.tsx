import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Fold, Folds, Item, Items, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { channels, findDecision, type ChannelCode, type Rel, type RelGroup, type RelNode } from "../data/decisions.ts";
import { go } from "../lib/router.ts";
import { shortDate, tokenize } from "./logic.ts";
import "./object-tabs.css";

// ---------- Code ----------

/** A read-only code block in three soft tones, with Copy. */
export function Code({ code, tall }: { code: string; tall?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="ocode" data-tall={tall || undefined}>
      <Button variant="quiet" size="sm" className="ocode-cp" onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>{copied ? "Copied" : "Copy"}</Button>
      <pre>{tokenize(code).map((t, i) => (t.k ? <span key={i} className={"ck-" + t.k}>{t.t}</span> : t.t))}</pre>
    </div>
  );
}

/** Code: what is the code behind this, and how do I use it? One channel at a time, read-only. */
const FOLD_CODE = "Code is read here and changed in its repository. A developer edits it in their own editor or coding agent, with Gloo connected there to give the contract and the rules. When the change lands, Gloo brings it in as a proposal.";
export function CodeTab<C extends string>({ name, code, chans = channels as unknown as [C, string][], fold = FOLD_CODE }: {
  name: string; code: Record<C, ChannelCode>; chans?: [C, string][]; fold?: string;
}) {
  const toast = useToast();
  const [ch, setCh] = useState<C>(chans[0][0]);
  const [file, setFile] = useState(0);
  const c = code[ch];
  const f = c?.files[Math.min(file, c.files.length - 1)];
  return (
    <div className="tabp">
      <div className="octrl"><span className="cmuted csmall">Channel</span>
        <Segmented label="Channel" value={ch} onChange={(v) => { setCh(v); setFile(0); }}
          options={chans.map(([v, l]) => ({ value: v, label: code[v]?.behind ? <span className="ochan">{l}<i aria-label="behind" /></span> : l }))} />
      </div>
      {c && f ? <>
        <Section title="Use it"><Code code={c.use} /></Section>
        <Section title={c.section ?? "Source"}>
          {c.behind && <p className="obehind"><i /><span>{c.behind}</span><Button size="sm" onClick={() => toast("Gloo opened a pull request in ginga/ios. The iOS team reviews it there.")}>Open a pull request</Button></p>}
          <div className="osrc"><span className="cmono">{f.path}</span><span className="cmuted">{c.synced}</span>
            <Button variant="quiet" size="sm" leadingIcon={<Icon name="external" />} onClick={() => toast(`Opens the file in ${c.link ?? "GitHub"}`)}>{`${c.link === "Figma" ? "Open" : "View"} in ${c.link ?? "GitHub"}`}</Button></div>
          {c.files.length > 1 && <div><Segmented label="File" value={String(file)} options={c.files.map((x, i) => ({ value: String(i), label: x.name }))} onChange={(v) => setFile(+v)} /></div>}
          <Code code={f.code} tall />
        </Section>
      </> : (
        <div className="cempty">
          <h3 className="csec-h">No {chans.find(([v]) => v === ch)![1]} code yet</h3>
          <p className="cmuted">{name} has a contract for {chans.find(([v]) => v === ch)![1]} and no code behind it. A developer writes it in their own editor or coding agent, with Gloo connected, and it arrives here as a proposal.</p>
          <div className="cempty-a"><Button size="sm" onClick={() => go("/integrations")}>Connect a repository</Button>
            <Button variant="quiet" size="sm" onClick={() => { navigator.clipboard?.writeText(`Build ${name} for ${ch}. Follow the contract and the must rules from Gloo.`).catch(() => {}); toast("Brief copied. It carries the contract and the rules."); }}>Copy the brief for a coding agent</Button></div>
        </div>
      )}
      <Folds><Fold summary="Changing this code">
        <p>{fold}</p>
      </Fold></Folds>
    </div>
  );
}

// ---------- Relationships ----------

type Card = (n: RelNode, uses: boolean) => [string, string][];
type View = { x: number; y: number; k: number };

/** Relationships: what does this depend on, and what feels it if it changes? A graph on a canvas with a list beside it,
 *  then "What governs it". One level only. */
export function RelationsTab({ name, center, rel, card, numbers, about, maxH }: {
  name: string; center: ReactNode; rel: Rel; card: Card; numbers: [number, string][]; about?: string; maxH?: number;
}) {
  const toast = useToast();
  const [view, setView] = useState<"g" | "l">("g");
  const open = (n: { name: string; route?: string }) => (n.route ? go(n.route) : toast(`Opens the ${n.name} page`));
  const decisions = rel.decisions.map((id) => findDecision(id)!);
  return (
    <div className="tabp">
      <div className="onums">{numbers.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
      <div className="orel" data-v={view}>
        <div className="orel-v"><span className="cmuted csmall">View</span><Segmented label="View" value={view} options={[{ value: "g", label: "Graph" }, { value: "l", label: "List" }]} onChange={setView} /></div>
        {view === "g" && <Graph name={name} center={center} rel={rel} card={card} onOpen={open} maxH={maxH} />}
        <div className="olist">
          {([[rel.titles?.[0] ?? `${name} uses`, rel.uses, false], [rel.titles?.[1] ?? `Uses ${name}`, rel.usedBy, true]] as [string, RelGroup[], boolean][]).map(([h, gs, right]) => (
            <Section key={h} title={h}>{gs.map((g) => (
              <div key={g.title} className="olg"><p className="ocat" data-k={g.kind}><i />{g.title} <span>{g.nodes.length}</span></p>
                <Items>{g.nodes.map((n) => <Item key={n.name} title={n.name} sub={n.line} status={right ? String(n.times ?? 1) : undefined} onClick={() => open(n)} />)}</Items></div>
            ))}</Section>
          ))}
        </div>
      </div>
      {(rel.principles.length > 0 || decisions.length > 0) && <Section title="What governs it">
        <div className="ogov">
          <div className="olg"><p className="ocat">Principles <span>{rel.principles.length}</span></p>
            <Items>{rel.principles.map(([p, why, r]) => <Item key={p} title={p} sub={why} onClick={() => go(r)} />)}</Items></div>
          <div className="olg"><p className="ocat">Decisions <span>{decisions.length}</span></p>
            <Items>{decisions.map((d) => <Item key={d.id} title={d.title} sub={`Decided by ${d.by}`} status={shortDate(d.date)} onClick={() => go("/decisions/" + d.id)} />)}</Items>
            {about && <button type="button" className="clink-q ogov-all" onClick={() => go("/decisions/about/" + encodeURIComponent(about))}>All decisions about {about}</button>}</div>
        </div>
      </Section>}
    </div>
  );
}

/** A long category shows the 8 that use it most, then "N more". */
const SHOWN = 8;
/** Fit never goes below this: past it the graph keeps its size, starts at the top, and the middle stays in view. */
const MIN_FIT = 0.74;

function Graph({ name, center, rel, card, onOpen, maxH = 680 }: { name: string; center: ReactNode; rel: Rel; card: Card; onOpen: (n: RelNode) => void; maxH?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const g = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<View>({ x: 0, y: 0, k: 1 });
  const [h, setH] = useState(680);
  const [anim, setAnim] = useState(false);
  const [shut, setShut] = useState<string[]>([]);
  const [all, setAll] = useState<string[]>([]);
  const [hubTop, setHubTop] = useState<number | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [sel, setSel] = useState<{ id: string; node: RelNode; uses: boolean } | null>(null);
  const [paths, setPaths] = useState<{ id: string; d: string; k: string; grp?: boolean }[]>([]);
  const [cardPos, setCardPos] = useState<{ left: number; top: number; d: string } | null>(null);
  const caption0 = `Point at a name to see how it relates to ${name}. Drag to move around.`;
  const say = (hover && find(hover)?.says) || caption0;

  function find(id: string) { const [side, gi, ni] = id.split(":"); return (side === "u" ? rel.uses : rel.usedBy)[+gi]?.nodes[+ni]; }

  const fit = useCallback(() => {
    const b = box.current, el = g.current; if (!b || !el) return;
    const bh = Math.min(maxH, Math.max(400, el.offsetHeight + 120)), av = bh - 120;
    const k = Math.max(MIN_FIT, Math.min(1, (b.clientWidth - 48) / el.offsetWidth, av / el.offsetHeight));
    const tall = el.offsetHeight * k > av;
    // Too tall to fit: start at the top and keep the thing in the middle where the eye lands.
    const top = tall ? av / 2 / k - (hub.current?.offsetHeight ?? 0) / 2 : null;
    setHubTop(top);
    setH(bh); setAnim(true); setV({ x: 0, y: tall ? 64 - bh / 2 + (el.offsetHeight * k) / 2 : 0, k }); setTimeout(() => setAnim(false), 280);
  }, [maxH]);

  /** Lines in the graph's own coordinates, so panning and zooming never redraw them. */
  const draw = useCallback(() => {
    const el = g.current, h = hub.current; if (!el || !h) return;
    const k = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const G = el.getBoundingClientRect(), H = h.getBoundingClientRect();
    const X = (n: number) => (n - G.left) / k, Y = (n: number) => (n - G.top) / k;
    const curve = (N: DOMRect) => {
      const left = N.left < H.left;
      const x1 = left ? X(N.right) + 6 : X(H.right) + 6, y1 = left ? Y(N.top + N.height / 2) : Y(H.top + H.height / 2);
      const x2 = left ? X(H.left) - 6 : X(N.left) - 6, y2 = left ? Y(H.top + H.height / 2) : Y(N.top + N.height / 2), dx = (x2 - x1) / 2;
      return `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
    };
    const out: { id: string; d: string; k: string; grp?: boolean }[] = [];
    el.querySelectorAll<HTMLElement>("[data-id]").forEach((n) => out.push({ id: n.dataset.id!, d: curve(n.getBoundingClientRect()), k: n.dataset.k!, grp: n.dataset.grp === "1" }));
    setPaths(out);
  }, []);

  useLayoutEffect(() => { draw(); }, [draw, shut, all, hubTop]);
  useEffect(() => {
    fit(); draw();
    const ro = new ResizeObserver(() => { draw(); });
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(() => { draw(); fit(); });
    return () => ro.disconnect();
  }, [fit, draw]);

  // The card opens beside the clicked chip, on the outer side, and the view moves so it is never cut.
  useLayoutEffect(() => {
    if (!sel) { setCardPos(null); return; }
    const el = g.current, c = cardRef.current, n = el?.querySelector<HTMLElement>(`[data-id="${sel.id}"]`);
    if (!el || !c || !n) { setSel(null); return; }
    const k = el.getBoundingClientRect().width / el.offsetWidth || 1, G = el.getBoundingClientRect(), N = n.getBoundingClientRect();
    const cy = (N.top + N.height / 2 - G.top) / k, nl = (N.left - G.left) / k, nr = (N.right - G.left) / k, w = c.offsetWidth, h = c.offsetHeight;
    const left = sel.uses ? nl - 24 - w : nr + 24;
    setCardPos({ left, top: cy - h / 2, d: sel.uses ? `M${left + w} ${cy} L${nl} ${cy}` : `M${nr} ${cy} L${left} ${cy}` });
  }, [sel, shut, all]);
  useEffect(() => {
    if (!cardPos || !box.current || !cardRef.current) return;
    const b = box.current.getBoundingClientRect(), c = cardRef.current.getBoundingClientRect(), m = 16;
    let dx = 0, dy = 0;
    if (c.left < b.left + m) dx = b.left + m - c.left; else if (c.right > b.right - m) dx = b.right - m - c.right;
    if (c.top < b.top + 56) dy = b.top + 56 - c.top; else if (c.bottom > b.bottom - 44) dy = b.bottom - 44 - c.bottom;
    if (dx || dy) { setAnim(true); setV((p) => ({ ...p, x: p.x + dx, y: p.y + dy })); setTimeout(() => setAnim(false), 280); }
  }, [cardPos]);

  // Drag to move. Zoom is on the buttons only, so the page scroll is never trapped.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button,a,.ocard")) return;
    drag.current = { x: e.clientX - v.x, y: e.clientY - v.y }; box.current?.setPointerCapture(e.pointerId); box.current?.setAttribute("data-drag", "");
  };
  const move = (e: React.PointerEvent) => { if (drag.current) { const d = drag.current; setV((p) => ({ ...p, x: e.clientX - d.x, y: e.clientY - d.y })); } };
  const up = () => { drag.current = null; box.current?.removeAttribute("data-drag"); };
  const zoom = (z: number) => setV((p) => ({ ...p, k: Math.max(0.5, Math.min(1.6, +(p.k + z * 0.15).toFixed(2))) }));

  const col = (side: "u" | "b", title: string, groups: RelGroup[]) => (
    <div className="ogcol">
      <p className="ogh">{title}</p>
      {groups.map((gr, gi) => {
        const key = side + gi, closed = shut.includes(key);
        return (
          <div key={gr.title} className="ogg">
            <button type="button" className="ocat ogtog" data-k={gr.kind} aria-expanded={!closed} {...(closed ? { "data-id": key, "data-grp": "1" } : {})}
              onClick={() => setShut(closed ? shut.filter((x) => x !== key) : [...shut, key])}>
              <Icon name="chev" size={12} /><i />{gr.title} <span>{gr.nodes.length}</span></button>
            {!closed && gr.nodes.map((n, ni) => {
              if (gr.nodes.length > SHOWN && ni >= SHOWN && !all.includes(key)) return null;
              const id = `${side}:${gi}:${ni}`;
              return (
                <button key={n.name} type="button" className="onode" data-id={id} data-k={n.kind} aria-pressed={sel?.id === id}
                  onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
                  onClick={() => setSel(sel?.id === id ? null : { id, node: n, uses: side === "u" })}>
                  {n.name}{side === "b" && (n.times ?? 1) > 1 && <small>×{n.times}</small>}
                </button>
              );
            })}
            {!closed && gr.nodes.length > SHOWN && (
              <button type="button" className="omore" data-id={key + ":more"} data-k="idle"
                onClick={() => { setSel(null); setAll(all.includes(key) ? all.filter((x) => x !== key) : [...all, key]); setTimeout(fit, 0); }}>
                {all.includes(key) ? "Show fewer" : `${gr.nodes.length - SHOWN} more`}</button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="obox" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      style={{ height: h, backgroundPosition: `${v.x}px ${v.y}px` }}>
      <div className="ograph" ref={g} data-anim={anim || undefined} style={{ transform: `translate(calc(-50% + ${v.x}px), calc(-50% + ${v.y}px)) scale(${v.k})` }}>
        <svg aria-hidden="true">
          {paths.map((p) => <path key={p.id} data-k={p.k} data-grp={p.grp || undefined} data-on={hover === p.id || sel?.id === p.id || undefined} d={p.d} />)}
          {sel && cardPos && <path data-k={sel.node.kind} data-on d={cardPos.d} />}
        </svg>
        {col("u", rel.titles?.[0] ?? `${name} uses`, rel.uses)}
        <div className="ohub" ref={hub} style={hubTop !== null ? { alignSelf: "start", marginTop: hubTop } : undefined}>{center}</div>
        {col("b", rel.titles?.[1] ?? `Uses ${name}`, rel.usedBy)}
        {sel && (
          <div className="ocard" ref={cardRef} style={cardPos ? { left: cardPos.left, top: cardPos.top } : { visibility: "hidden" }} role="dialog" aria-label={sel.node.name}>
            <button type="button" className="ocard-x" aria-label="Close" onClick={() => setSel(null)}><Icon name="close" size={12} /></button>
            <b>{sel.node.kind === "prim" ? `${name} points to ${sel.node.name}` : sel.uses ? `${name} uses ${sel.node.name}` : `${sel.node.name} uses ${name}`}</b>
            <p className="cmuted">{sel.node.says}</p>
            <dl>{(sel.node.rows ?? card(sel.node, sel.uses)).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
            <button type="button" className="clink" onClick={() => onOpen(sel.node)}>Open {sel.node.name}</button>
          </div>
        )}
      </div>
      <p className="ocap" data-on={hover ? "" : undefined}>{say}</p>
      <div className="ozoom">
        <button type="button" aria-label="Zoom out" onClick={() => zoom(-1)}>−</button>
        <button type="button" aria-label="Zoom in" onClick={() => zoom(1)}>+</button>
        <button type="button" onClick={fit}>Fit</button>
      </div>
    </div>
  );
}
