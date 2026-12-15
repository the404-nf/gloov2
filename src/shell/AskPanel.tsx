import { En } from "../i18n/En.tsx";
import { tx, typed } from "../i18n/t.ts";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon.tsx";
import { Button } from "../components/Button.tsx";
import { useToast } from "../components/Toast.tsx";
import { answer, askScope, pastChats, type Chat, type Turn } from "../data/ask.ts";
import { go } from "../lib/router.ts";
import { useOnboard } from "../system/useOnboard.ts";

/** Chats started in this visit, kept until reload. Past chats are private to the person. */
let started: Chat[] = [];

/** Ask Gloo: a chat in a panel beside the page, answered by Roda guide. It opens clean on the page you are on.
 *  It can draft a proposal and never sends one. */
export type AskStart = { q?: string; chat?: Chat };
/** Open Ask Gloo from any page inside the shell. */
export const askGloo = (s: AskStart = {}) => { dispatchEvent(new CustomEvent<AskStart>("gloo:ask", { detail: s })); };
export function AskPanel({ page, start, onClose }: { page: string; start?: AskStart; onClose: () => void }) {
  const toast = useToast();
  const scope = askScope(page);
  const [chip, setChip] = useState<string | null>(scope.chip);
  const [view, setView] = useState<"chat" | "past">("chat");
  const { who } = useOnboard();
  const [chat, setChat] = useState<Chat | null>(() => start?.chat ?? (start?.q ? { id: `s${Date.now()}`, page: `On ${page}`, when: "Today", turns: [answer(start.q, who.role)] } : null));
  const [drafted, setDrafted] = useState<string[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { setChip(scope.chip); }, [scope.chip]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [chat]);
  useEffect(() => { field.current?.focus(); }, []);

  const keep = () => { if (chat && !pastChats.includes(chat) && !started.includes(chat)) started = [chat, ...started]; };
  const send = (q: string) => {
    const t = q.trim(); if (!t) return;
    const turn = answer(t, who.role);
    setChat((c) => (c ? { ...c, turns: [...c.turns, turn] } : { id: `s${Date.now()}`, page: `On ${chip ?? page}`, when: "Today", turns: [turn] }));
    setText(""); setView("chat");
  };
  const fresh = () => { keep(); setChat(null); setView("chat"); };
  const open = (c: Chat) => { keep(); setChat(c); setView("chat"); };
  /** **bold** and [label](/route) inside an answer. */
  const rich = (text: string) => text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, k) => {
    const b = part.match(/^\*\*(.+)\*\*$/); if (b) return <b key={k}>{b[1]}</b>;
    const l = part.match(/^\[(.+)\]\((.+)\)$/); if (l) return <button key={k} type="button" className="clink" onClick={() => go(l[2])}>{l[1]}</button>;
    return part;
  });
  const link = ([label, route]: [string, string?]) => <button key={label} type="button" className="clink" onClick={() => (route ? go(route) : toast(`${label} has no page yet`))}>{label}</button>;
  const answerOf = (t: Turn, i: number) => (
    <div className="gans" key={i}>
      {t.rich ? t.rich.map((para, k) => <p key={k}>{rich(tx(para))}</p>) : <p>{t.a}</p>}
      {t.next && i === chat!.turns.length - 1 && <div className="gnext">{t.next.map((n) => <button key={n} type="button" className="gsug-q" onClick={() => send(n)}>{n}</button>)}</div>}
      {t.from.length > 0 && <div className="gused"><span className="cmuted csmall">From</span>{t.from.map(link)}</div>}
      {t.missing && (drafted.includes(t.missing)
        ? <div className="gdraft" role="status"><b>Draft ready: {t.missing}</b><p className="cmuted csmall">Only you see it. <button type="button" className="clink" onClick={() => toast("A draft for a new component is not designed yet")}>Open the draft</button></p></div>
        : <div className="gdr"><div><Button size="sm" onClick={() => setDrafted([...drafted, t.missing!])}>Draft a proposal</Button></div><p className="cmuted csmall">It opens as your draft. Nothing is sent until you propose it.</p></div>)}
    </div>
  );

  return (
    <aside className="gask" aria-label="Ask Gloo">
      <header className="gask-h">
        <b>Ask Gloo</b>
        <span className="gask-t">
          {(chat || view === "past") && <Button variant="quiet" size="sm" onClick={fresh}>New chat</Button>}
          <Button variant="quiet" size="sm" aria-label="Past chats" aria-pressed={view === "past"} leadingIcon={<Icon name="clock" />} onClick={() => setView(view === "past" ? "chat" : "past")} />
          <Button variant="quiet" size="sm" aria-label="Close" leadingIcon={<Icon name="close" />} onClick={onClose} />
        </span>
      </header>
      <div className="gask-b">
        {view === "past" ? (
          <div className="ghist">
            <p className="cmuted csmall">Your past chats. Only you see them. Open one to continue it.</p>
            <div className="ghist-l">{[...started, ...pastChats.filter((c) => !started.some((x) => x.turns[0].q === c.turns[0].q))].map((c) => (
              <button key={c.id} type="button" onClick={() => open(c)}><b><En>{typed(c.turns[0].q)}</En></b><span className="cmuted csmall">{c.page}</span><span className="ghist-w cmuted csmall">{c.when}</span></button>
            ))}</div>
          </div>
        ) : chat ? (
          <div className="gchat">
            {chat.turns.map((t, i) => <div className="gturn" key={i}><p className="gq"><En>{typed(t.q)}</En></p>{answerOf(t, i)}</div>)}
            <div ref={end} />
          </div>
        ) : (
          <div className="gsug">
            <p className="cmuted">{chip ? `Ask about ${chip}, or anything in Roda.` : "Ask anything in Roda."}</p>
            {scope.suggestions.map((q) => <button key={q} type="button" className="gsug-q" onClick={() => send(q)}>{q}</button>)}
          </div>
        )}
      </div>
      <form className="gask-f" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        {chip && <div className="gctx"><span className="onode gchip" data-k={chip === "Button" ? "comp" : "plain"}>{chip}<button type="button" aria-label="Do not use this page" onClick={() => setChip(null)}><Icon name="close" size={12} /></button></span><span className="cmuted csmall">It reads the page you are on</span></div>}
        <label className="gfield">
          <input ref={field} type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question" aria-label="Ask a question" autoComplete="off" />
          <button type="submit" className="gsend" aria-label="Send"><Icon name="up" /></button>
        </label>
        <p className="cmuted csmall">Only you see what you ask here. Answered by <button type="button" className="clink" onClick={() => go("/team/agents/roda-guide")}>Roda guide</button>.</p>
      </form>
    </aside>
  );
}
