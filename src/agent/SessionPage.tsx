import { useState } from "react";
import { Avatar } from "../components/Avatar.tsx";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { people } from "../data/elos.ts";
import { go } from "../lib/router.ts";
import { EventRow, ExtAv } from "./bits.tsx";
import { callsIn, GLOO, LAST, parseRich, sessionTotals, STEPS, T, tokensIn, type Line } from "./story.ts";
import { useStory } from "./useStory.ts";
import { En } from "../i18n/En.tsx";
import "../review/review.css";
import "./agent.css";

/** Open session: what the agent read and sent, beside what people saw in Gloo at that moment. */
export function SessionPage() {
  const { story, reach } = useStory();
  const [step, setStep] = useState(Math.min(story.step, LAST));
  const shown = Math.min(step, story.step);
  const total = sessionTotals(story.step);
  const g = GLOO[shown];
  const lines = T[shown];
  return (
    <div className="plist-p ses">
      <header className="ag-head">
        <div className="prop-ttl">
          <div className="row"><ExtAv size={24} /><h1 className="t-title-1">Session</h1></div>
          <p className="muted"><b className="ink">Checkout team agent</b>, with Rafa Lima in checkout-web. {total.calls} calls, {total.tokens.toLocaleString("en")} tokens so far. Read only: this is a record, not a remote control.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => go("/team")}>Back to Team</Button>
      </header>

      <div className="ses-steps" role="tablist" aria-label="Moments in the session">
        {STEPS.map((s, i) => (
          <button key={s.k} role="tab" aria-selected={i === shown} disabled={i > story.step} onClick={() => setStep(i)}>
            <i>{i + 1}</i><span>{s.k}<small>{s.when}</small></span>
          </button>
        ))}
        {story.step < LAST && <Button variant="quiet" size="sm" title="Prototype only: plays the story forward" onClick={() => { reach(story.step + 1); setStep(story.step + 1); }}>Play next: {STEPS[story.step + 1].k}</Button>}
      </div>

      <div className="ses-grid">
        <section className="ses-term" data-mode="dark" aria-label="What the agent read and sent">
          <div className="term-h"><span className="dot" /><En>gloo · Roda</En><span className="sp" /><En>{tokensIn(lines) ? `${callsIn(lines)} call${callsIn(lines) > 1 ? "s" : ""}, ${tokensIn(lines).toLocaleString("en")} tokens` : ""}</En></div>
          <div className="term-b">{lines.map((l, i) => <TermLine key={`${shown}-${i}`} l={l} />)}</div>
        </section>
        <section className="ses-gloo" aria-label="What people saw in Gloo">
          <h2 className="sec-h">In Gloo<small>{STEPS[shown].when}. {STEPS[shown].hint}</small></h2>
          <div className="g-card">
            <div className="ses-gh"><b>{g.title}</b>{g.link && <Button variant="ghost" size="xs" onClick={() => go(g.link![1])}>{g.link[0]}</Button>}</div>
            {g.events.length > 0 && <div className="thr">{g.events.map((e, i) => <EventRow key={i} e={e} />)}</div>}
            {g.quiet && <p className="ag-quiet in"><Icon name="mute" /><span>{g.quiet}</span></p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function Rich({ s }: { s: string }) {
  return <En>{parseRich(s).map((r, i) => r.k ? <span key={i} className={`tk-${r.k}`}>{r.text}</span> : r.text)}</En>;
}

function TermLine({ l }: { l: Line }) {
  const [open, setOpen] = useState(true);
  if (l.t === "day") return <div className="t-day"><En>{l.text}</En></div>;
  if (l.t === "user") return <div className="t-user"><Avatar person={people.rafa} size={18} /><span><En>{l.text}</En></span></div>;
  if (l.t === "say") return <div className="t-say"><En>{l.text}</En></div>;
  if (l.t === "call") return <div className="t-call"><span className="t-fn"><En>{l.fn}</En></span><span className="t-args"><En>{l.args}</En></span><span className="t-tk"><En>{`${l.tokens} tokens`}</En></span></div>;
  return (
    <div className="t-res" data-tone={l.tone}>
      <button className="t-rh" aria-expanded={open} onClick={() => setOpen(!open)}><span><En>{l.label}</En></span><span className="t-tog"><En>{open ? "Hide" : "Show"}</En></span></button>
      {open && <pre><Rich s={l.body} /></pre>}
    </div>
  );
}
