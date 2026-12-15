import { useState } from "react";
import { CanvasHint } from "./CanvasHint.tsx";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { canPropose, datePicker } from "../data/making.ts";
import { go } from "../lib/router.ts";
import { AgentMark } from "./Chat.tsx";
import { CheckIcon } from "./Inspector.tsx";
import "./canvas.css";

/** The first draft of a new component, in the same Canvas. Only the contract checklist is new (handoff 9).
 *  The date picker itself is a sketch: how it is drawn does not matter yet. */
export function NewCanvas() {
  const [ltab, setLtab] = useState<"structure" | "chat">("structure");
  const [sel, setSel] = useState("Calendar");
  const ok = canPropose(datePicker.contract);
  const days = Array.from({ length: 35 }, (_, i) => i - 2);
  return (
    <div className="cnv">
      <header className="tbar">
        <Button variant="quiet" size="sm" leadingIcon={<Icon name="back" />} onClick={() => go("/components")} title="Back to Components"><span className="hide-m">Components</span></Button>
        <span className="tsep hide-m" />
        <div className="ttl"><input value="Date picker" readOnly aria-label="Component name" size={12} /><small>New component. Saved.</small></div>
        <span className="hide-m"><Badge>Private draft</Badge></span>
        <Button variant="primary" size="sm" disabled={!ok} title={ok ? undefined : "Every line of “Before you can propose” must be done"}>Review and propose</Button>
      </header>
      <CanvasHint />
      <div className="cbody">
        <aside className="cpanel cpanel-l">
          <div className="ptabs" role="tablist">
            <button role="tab" aria-selected={ltab === "structure"} onClick={() => setLtab("structure")}>Structure</button>
            <button role="tab" aria-selected={ltab === "chat"} onClick={() => setLtab("chat")}><Icon name="spark" size={14} />Chat</button>
          </div>
          {ltab === "structure" ? <div className="pscroll">
            <div className="grp">Date picker<span className="reach">4 parts</span></div>
            <div className="vlist">{datePicker.parts.map(([p, from]) => (
              <button key={p} className="prow" data-on={sel === p || undefined} onClick={() => setSel(p)}>
                <Icon name={from === "new" ? "plus" : "layers"} size={14} /><span>{p}{from === "new" && <span className="newt">new</span>}</span><span className="prow-t">{from === "new" ? "" : `from ${from}`}</span>
              </button>
            ))}</div>
          </div> : <div className="chat"><div className="thread">
            <div className="ai"><div className="ai-who"><AgentMark />Gloo<small>for Leandro</small></div><div>{datePicker.gloo}</div></div>
          </div></div>}
        </aside>
        <section className="cstage">
          <div className="cv2">
            <div className="dps" data-sel={sel}>
              <label className="dps-f" data-p="Field"><small>Delivery date</small><span>Thu 18 Dec<Icon name="down" size={12} /></span></label>
              <div className="dps-c" data-p="Calendar">
                <div className="dps-h"><b>December 2026</b><span><Icon name="back" size={12} /><Icon name="arrow" size={12} /></span></div>
                <div className="dps-w">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <i key={i}>{d}</i>)}</div>
                <div className="dps-g" data-p="Day">{days.map((n) => <i key={n} data-on={n === 18 || undefined} data-out={n < 1 || n > 31 || undefined}>{n < 1 ? "" : n > 31 ? "" : n}</i>)}</div>
              </div>
              <div className="dps-a" data-p="Actions"><Button size="sm" variant="ghost" tabIndex={-1}>Cancel</Button><Button size="sm" variant="primary" tabIndex={-1}>Choose</Button></div>
            </div>
          </div>
        </section>
        <aside className="cpanel cpanel-r">
          <div className="isec">
            <div className="isec-t"><b>Before you can propose</b></div>
            <div className="plist ctrc">{datePicker.contract.map(([t, line, done]) => (
              <div key={t}><span className={done ? "ck-ok" : "ck-na"}><CheckIcon k={done ? "ok" : "na"} /></span><span>{t}<br /><span className="muted pl-d">{line}</span></span></div>
            ))}</div>
            <p className="vnote">A component is a contract. It can be proposed when every line is done.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
