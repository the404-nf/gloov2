import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon.tsx";
import { go } from "../lib/router.ts";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "./Button.tsx";
import { MenuItem, Popover } from "./Popover.tsx";
import "./calm.css";

/** The shared pieces of the calmer pages (ADR 0001, the five rules). Every page uses these, so a
 *  status, a fold or a flag behaves the same everywhere. */

/** One single column, no rails. `bar` sticks to the bottom of the scroll area. */
export function Page({ narrow, bar, children }: { narrow?: boolean; bar?: ReactNode; children: ReactNode }) {
  return (
    <div className="cp-wrap">
      <div className="cp" data-narrow={narrow || undefined}>{children}</div>
      {bar}
    </div>
  );
}

/** Whose turn it is, in one line. you: waiting on the viewer. wait: someone else or scheduled. done: finished. */
export type StatusTone = "you" | "wait" | "done";
export function Status({ tone, lead, children }: { tone: StatusTone; lead: string; children?: ReactNode }) {
  return <p className="cs" data-t={tone}><b>{lead}</b>{children && <span>{children}</span>}</p>;
}

/** Agent view: another way of seeing the same page, so a switch and not a button. One state for the whole prototype. */
export function AgentSwitch() {
  const [on, set] = useAgentView();
  return <button type="button" className="asw" role="switch" aria-checked={on} onClick={() => set(!on)}><u />Agent view</button>;
}

/** Status sentence, title, one muted line of meta, optional quote. To the right of the title, always in this order:
 *  the Agent view switch (when the page has one), a thin line, then the actions from the quietest to the primary,
 *  which is last. Pages pass their actions in that order; the switch and the line are placed here so no page differs. */
export function PageHead({ back, status, title, purpose, meta, quote, quoteBy, actions, agent }: {
  back?: [string, string]; status?: ReactNode; title: ReactNode; purpose?: ReactNode; meta?: ReactNode; quote?: ReactNode; quoteBy?: ReactNode; actions?: ReactNode;
  /** The page has an agent view. */ agent?: boolean;
}) {
  const [on] = useAgentView();
  return (
    <header className="ch">
      {back && <Back label={back[0]} to={back[1]} />}
      {status}
      <div className="ch-row">
        <h1 className="ch-title">{title}</h1>
        {(actions || agent) && <div className="ch-acts">{agent && <AgentSwitch />}{agent && actions && <i className="ch-sep" aria-hidden />}{actions}</div>}
        {(purpose || meta || (agent && on)) && <div className="ch-t">
          {purpose && <p className="ch-purpose">{purpose}</p>}
          {meta && <p className="ch-meta">{meta}</p>}
          {agent && on && <p className="ch-agent">You are seeing what an agent receives from this page.</p>}
        </div>}
      </div>
      {quote && <blockquote className="cq">{quote}{quoteBy && <footer>{quoteBy}</footer>}</blockquote>}
    </header>
  );
}

/** The one line that asks something of the viewer. Only rendered when something does. */
export function Ask({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="cask"><span className="cdot" /><Clamp>{children}</Clamp>{action}</div>;
}

/** A note's text: two lines at most. Longer text is cut with an ellipsis and "See more" opens the rest in place.
 *  Text that fits shows no "See more". Handoff 16. */
export function Clamp({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [over, setOver] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const check = () => setOver(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, children]);
  return (
    <span className="cnote">
      <span ref={ref} className="cclamp" data-open={open || undefined}>{children}</span>
      {(over || open) && <button type="button" className="cnote-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "See less" : "See more"}<Icon name="chev" /></button>}
    </span>
  );
}

/** A section: heading, then content. */
export function Section({ title, note, id, children }: { title: ReactNode; note?: ReactNode; id?: string; children: ReactNode }) {
  return <section className="csec" id={id}><h3 className="csec-h">{title}</h3>{note && <p className="csec-note">{note}</p>}{children}</section>;
}

/** A one-line summary that opens in place. The summary already tells the state. */
export function Fold({ summary, open, children }: { summary: ReactNode; open?: boolean; children: ReactNode }) {
  return <details className="cfold" open={open}><summary>{summary}</summary><div className="cfold-b">{children}</div></details>;
}
export const Folds = ({ children }: { children: ReactNode }) => <div className="cfolds">{children}</div>;
/** A small inline fold, for a "show more" inside a section. */
export function MoreFold({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return <details className="cmore"><summary>{summary}</summary>{children}</details>;
}

/** Quiet rows: label, muted middle, plain status at the right. Color only when it needs the viewer or warns. */
export type RowTone = "you" | "warn" | "live";
export function Rows({ children }: { children: ReactNode }) { return <div className="crows">{children}</div>; }
/** A note on a list row: a colored dot whose words open while the pointer is on the row, and always show on touch.
 *  The row stays on one line: its text is cut with an ellipsis, never wrapped. One pattern for every list (Leandro, 6 Dec). */
export type NoteTone = "you" | "warn" | "note";
export const DotNote = ({ text, tone }: { text: ReactNode; tone: NoteTone }) => <span className="dotn" data-t={tone}><i /><em>{text}</em></span>;
const isNote = (tone?: RowTone): tone is "you" | "warn" => tone === "you" || tone === "warn";

export function Row({ label, mid, status, tone, expanded, onClick }: { label: ReactNode; mid?: ReactNode; status?: ReactNode; tone?: RowTone; expanded?: boolean; onClick?: () => void }) {
  const note = isNote(tone) && status != null && status !== false;
  const inner = <><span className="crow-l">{label}</span><span className="crow-m">{mid}</span><span className="crow-s" data-t={note ? undefined : tone}>{note ? <DotNote text={status} tone={tone} /> : status}</span></>;
  return onClick ? <button type="button" className="crow" data-link data-note={note || undefined} aria-expanded={expanded} onClick={onClick}>{inner}</button> : <div className="crow" data-note={note || undefined}>{inner}</div>;
}

/** Two-line rows for lists of things: title, who and when, plain status. */
export function Item({ title, sub, status, tone, lead, action, onClick }: { title: ReactNode; sub?: ReactNode; status?: ReactNode; tone?: RowTone; lead?: ReactNode; action?: ReactNode; onClick?: () => void }) {
  const note = isNote(tone) && status != null && status !== false;
  const inner = <>{lead}<span className="cli-t"><b>{title}</b>{sub && <small>{sub}</small>}</span><span className="crow-s" data-t={note ? undefined : tone}>{note ? <DotNote text={status} tone={tone} /> : status}</span>{action}</>;
  return onClick ? <button type="button" className="cli" data-note={note || undefined} onClick={onClick}>{inner}</button> : <div className="cli" data-note={note || undefined}>{inner}</div>;
}
export const Items = ({ children }: { children: ReactNode }) => <div className="clis">{children}</div>;

/** Rules as plain sentences, each with its why. */
export function Rules({ children }: { children: ReactNode }) { return <ul className="crules">{children}</ul>; }
/** A rule that came from a decision ends with a quiet "Decision" link. */
export function RuleLine({ rule, why, decision, children }: { rule: ReactNode; why: ReactNode; decision?: string; children?: ReactNode }) {
  return <li><b>{rule}</b><span>{why}{decision && <> <button type="button" className="clink-q crule-d" onClick={() => go("/decisions/" + decision)}>Decision</button></>}</span>{children}</li>;
}

/** One warm line for a real exception, placed beside the thing it is about. */
export function Flag({ children }: { children: ReactNode }) {
  return <div className="cflag"><span className="cdot" /><Clamp>{children}</Clamp></div>;
}

/** Sticky bottom bar: one sentence, at most two buttons, plus More. */
export function BottomBar({ text, more, children }: { text: ReactNode; more?: [string, () => void][]; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cbar">
      <p>{text}</p>
      {more && more.length > 0 && (
        <span className="rel">
          <Button variant="quiet" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>More</Button>
          <Popover open={open} onClose={() => setOpen(false)} align="end" width={200}>
            {more.map(([l, f]) => <MenuItem key={l} onSelect={() => { setOpen(false); f(); }}>{l}</MenuItem>)}
          </Popover>
        </span>
      )}
      {children}
    </div>
  );
}

/** Above the title of every page opened from a list: an arrow and the parent's name. The breadcrumb stays. */
export function Back({ label, to }: { label: string; to: string }) {
  return <button type="button" className="cback" onClick={() => go(to)}><Icon name="back" />{label}</button>;
}

/** A quiet tag, such as "From Ginga". */
export const Tag = ({ children }: { children: ReactNode }) => <span className="ctag">{children}</span>;

/** A tab with nothing in it yet: what is missing, why it matters to people and agents, write it or ask Gloo. */
export function Empty({ title, why, write, onWrite, onAsk, note }: { title: string; why: ReactNode; write: string; onWrite: () => void; onAsk?: () => void; note?: ReactNode }) {
  return (
    <div className="cempty">
      <h3 className="csec-h">{title}</h3>
      <p className="cmuted">{why}</p>
      <div className="cempty-a"><Button size="sm" onClick={onWrite}>{write}</Button>{onAsk && <Button variant="quiet" size="sm" onClick={onAsk}>Ask Gloo to draft them</Button>}</div>
      {note && <p className="cmuted csmall">{note}</p>}
    </div>
  );
}

/** Categories on a reference page: every item listed, open by default, each closes with a chevron, plus "Collapse all". */
export function Groups({ aside, children }: { aside?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [anyOpen, setAnyOpen] = useState(true);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = () => setAnyOpen([...el.querySelectorAll<HTMLDetailsElement>(":scope > .cgrp")].some((d) => d.open));
    el.addEventListener("toggle", f, true); return () => el.removeEventListener("toggle", f, true);
  }, []);
  const all = () => ref.current?.querySelectorAll<HTMLDetailsElement>(":scope > .cgrp").forEach((d) => { d.open = !anyOpen; });
  return (
    <div className="cgrps" ref={ref}>
      <div className="cgrps-h"><Button variant="quiet" size="sm" onClick={all}>{anyOpen ? "Collapse all" : "Expand all"}</Button>{aside && <span className="cmuted csmall">{aside}</span>}</div>
      {children}
    </div>
  );
}
export function Group({ title, count, closed, children }: { title: string; count?: number; closed?: boolean; children: ReactNode }) {
  return <details className="cgrp" open={!closed}><summary><Icon name="chev" size={12} /><h3 className="csec-h">{title}</h3>{count !== undefined && <span className="ccnt">{count}</span>}</summary>{children}</details>;
}

/** Do is green and don't is red, wherever a do and a don't are shown (Leandro, 8 Dec): as a tint on the frame of the
 *  example (`ddf` with `data-dd`, no border) and on a small round mark. The words stay black or white. */
export type DdKind = "do" | "dont";
export const DdMark = ({ k }: { k: DdKind }) => <span className="ddm" data-dd={k} aria-hidden><Icon name={k === "do" ? "check" : "close"} size={10} /></span>;
export const DdLabel = ({ k }: { k: DdKind }) => <span className="ddl"><DdMark k={k} /><b>{k === "do" ? "Do" : "Don't"}</b></span>;
