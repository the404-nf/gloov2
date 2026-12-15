import { En } from "../i18n/En.tsx";
import { typed } from "../i18n/t.ts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Chip } from "../components/Chip.tsx";
import { Icon } from "../components/Icon.tsx";
import { short } from "../lib/tokens.ts";
import { emptyDraft, setVal, worst, where, type Draft } from "./model.ts";
import { Specimen } from "./Specimen.tsx";

type Turn =
  | { me: string }
  | { typing: true }
  | { ai: ReactNode; change?: { key: string; from: string; to: string }; opts?: string[]; picked?: number; acts?: [string, string][] };

const SUGGEST: [string, string][] = [
  ["ghost", "The ghost hover is too faint in dark mode"],
  ["soft", "Show me 3 softer Secondary fills"],
  ["ten", "Try 10px inset on small buttons"],
  ["primary", "Is Primary accessible in every theme?"],
];

/** Gloo, scripted for the prototype: it applies changes to your private draft, attributed and revertible per turn. */
export function Chat({ d, context, mode, theme, apply, revert, show, request, setEditing }: {
  d: Draft; context: string[]; mode: string; theme: string;
  apply: (key: string, t: string) => void; revert: (key: string) => void; show: (v: string, state: string) => void;
  request: () => void; setEditing: (b: boolean) => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns]);

  const ask = (id: string, msg: string) => {
    setUsed((u) => [...u, id]);
    setTurns((t) => [...t, { me: msg }, { typing: true }]);
    const editing = id === "ghost" || id === "soft"; if (editing) setEditing(true);
    setTimeout(() => {
      let reply: Turn;
      if (id === "ghost") {
        const from = d.V["ghost.fill.hover"], to = "color.action.secondary.hover";
        apply("ghost.fill.hover", to);
        reply = { ai: <>Moved Ghost hover from <Chip>{short(from)}</Chip> to <Chip>{short(to)}</Chip>. In dark that's gray.800 instead of gray.850, still 4.5:1 or better for the label in every theme.</>, change: { key: "ghost.fill.hover", from, to } };
      } else if (id === "soft") reply = { ai: "Three fills that already exist for buttons. Each keeps the label above 4.5:1 everywhere. Pick one and it lands in your draft; you can still revert.", opts: ["color.surface.raised", "color.surface.sunken", "color.status.info.background"] };
      else if (id === "ten") reply = { ai: <>There's no 10px inset for controls. Nearest are <Chip>space.2</Chip> 8 and <Chip>space.3</Chip> 12, and 10 is off the 4px grid, so a request would likely get pushback. Want to try 12 on small buttons, or request 10 anyway?</>, acts: [["Try space.3 on sm", "use12"], ["Request 10px", "req"]] };
      else if (id === "primary") {
        const w = worst(d.V, "primary");
        reply = w.r >= 4.5
          ? { ai: `Yes. Primary's label is ${w.r.toFixed(1)}:1 at its worst (${where(w)}), above the 4.5 the principle asks for, with Joga and Rua remapping it.` }
          : { ai: `No. Primary is ${w.r.toFixed(1)}:1 in ${where(w)}, under 4.5. I can switch the label back to a role that passes.`, acts: [["Fix label color", "fixprimary"]] };
      } else reply = { ai: "In this prototype I only know the suggested requests. In Gloo, I work on anything in this draft and stay inside the tokens and principles of Roda." };
      setTurns((t) => [...t.slice(0, -1), reply]);
      setEditing(false);
    }, id === "free" ? 600 : 1100);
  };
  const act = (a: string) => {
    if (a === "use12") { apply("base.padX.sm", "space.3"); show("base", "default"); }
    if (a === "req") request();
    if (a === "fixprimary") apply("primary.text", "color.action.primary.foreground");
  };
  const pick = (i: number, j: number, t: string) => {
    apply("secondary.fill.default", t); show("secondary", "default");
    setTurns((ts) => ts.map((x, k) => (k === i ? { ...x, picked: j } : x)));
  };

  return (
    <div className="chat">
      <div className="thread">
        {turns.length === 0 && <p className="muted chat-empty">Ask Gloo for a change. It works in your private draft, inside the tokens and principles of Roda, and every turn can be reverted.</p>}
        {turns.map((t, i) => "me" in t ? <div key={i} className="bub bub-me"><En>{typed(t.me)}</En></div>
          : "typing" in t ? <div key={i} className="ai"><div className="ai-who"><AgentMark />Gloo</div><span className="typing"><i /><i /><i /></span></div>
          : (
            <div key={i} className="ai">
              <div className="ai-who"><AgentMark />Gloo<small>for Leandro</small></div>
              <div>{t.ai}</div>
              {t.change && <div className="acard"><b>1 change in your draft</b><div className="row"><Chip>{t.change.key}</Chip></div>
                <div className="row"><Chip strike>{short(t.change.from)}</Chip>→<Chip>{short(t.change.to)}</Chip></div>
                <div className="row"><Button variant="ghost" size="xs" onClick={() => revert(t.change!.key)}>Revert turn</Button><Button variant="quiet" size="xs" onClick={() => show("ghost", "hover")}>Show me</Button></div></div>}
              {t.opts && <div className="opts">{t.opts.map((o, j) => (
                <button key={o} className="opt" data-on={t.picked === j || undefined} onClick={() => pick(i, j, o)}>
                  <span data-mode={mode} data-ds-theme={theme} className="opt-pv"><Specimen d={d} V={setVal(emptyDraft(), "secondary.fill.default", o).V} v="secondary" size="sm" state="default" lead={false} label="Label" /></span>
                  <span className="t-code opt-n">{short(o).replace("surface.", "").replace("status.", "")}</span>
                </button>))}</div>}
              {t.acts && <div className="row">{t.acts.map(([l, a], j) => <Button key={a} variant={j === 0 ? "primary" : "ghost"} size="xs" onClick={() => act(a)}>{l}</Button>)}</div>}
            </div>
          ))}
        <div ref={end} />
      </div>
      <div className="sugs">{SUGGEST.filter(([id]) => !used.includes(id)).map(([id, l]) => <button key={id} className="sug" onClick={() => ask(id, l)}>{l}</button>)}</div>
      <form className="chat-in" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { ask("free", text.trim()); setText(""); } }}>
        <div className="row">{context.map((c) => <span key={c} className="ctx-chip">{c}</span>)}</div>
        <div className="chat-in-r"><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask for a change" aria-label="Message" /><Button size="xs" type="submit">Send</Button></div>
      </form>
    </div>
  );
}
export const AgentMark = () => <span className="agent-mark"><Icon name="spark" size={12} /></span>;
