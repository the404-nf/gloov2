import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon.tsx";
import { useToast } from "../components/Toast.tsx";
import { chatFor } from "../data/ask.ts";
import { recent, search, type Hit } from "../data/search.ts";
import { go } from "../lib/router.ts";
import type { AskStart } from "./AskPanel.tsx";

type Row = { key: string; main: string; mid?: string; end?: string; spark?: boolean; run: () => void };

/** Search or ask: a small window over the page. A name finds a page; a question goes to Ask Gloo. No page of results. */
export function SearchDialog({ onClose, onAsk }: { onClose: () => void; onAsk: (s: AskStart) => void }) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [on, setOn] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { field.current?.focus(); }, []);
  useEffect(() => setOn(0), [q]);

  const open = (h: Hit) => { onClose(); if (h.route) go(h.route); else toast(`${h.name} has no page yet`); };
  const ask = (text: string) => { onClose(); onAsk({ q: text }); };
  const t = q.trim();
  const { question, hits } = search(t);
  const hitRow = (h: Hit): Row => ({ key: h.kind + h.name, main: h.name, mid: h.line, end: h.kind, run: () => open(h) });
  let head: string | null = null, note: string | null = null, rows: Row[] = [], after: Row[] = [];
  if (!t) {
    head = "Recent";
    rows = recent.map((r) => r.ask
      ? { key: r.text, main: r.text, end: "Asked Gloo", spark: true, run: () => { onClose(); const c = chatFor(r.text); onAsk(c ? { chat: c } : { q: r.text }); } }
      : { key: r.text, main: r.text, end: "Search", run: () => setQ(r.text) });
  } else if (question) {
    rows = [{ key: "ask", main: "Ask Gloo", mid: `“${t}”`, end: "Enter", spark: true, run: () => ask(t) }];
    if (hits.length) { after = hits.map(hitRow); }
  } else if (hits.length) {
    rows = [...hits.map(hitRow), { key: "ask", main: `Ask Gloo about “${t}”`, spark: true, run: () => ask(t) }];
  } else {
    note = `Nothing in Roda is called “${t}”.`;
    rows = [{ key: "ask", main: `Ask Gloo about “${t}”`, mid: "It can name the closest thing, or draft a proposal", end: "Enter", spark: true, run: () => ask(`Do we have a ${t}?`) }];
  }
  const all = [...rows, ...after];
  const row = (r: Row, i: number) => (
    <button key={r.key} type="button" className="gsr" data-on={i === on || undefined} data-ask={r.spark || undefined} onMouseEnter={() => setOn(i)} onClick={r.run}>
      <b>{r.spark && <Icon name="spark" />}<span>{r.main}</span></b><span className="gsr-m">{r.mid}</span><span className="gsr-e">{r.end}</span>
    </button>
  );
  return (
    <div className="gsv" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gsb" role="dialog" aria-modal="true" aria-label="Search or ask">
        <label className="gsi"><Icon name="search" />
          <input ref={field} type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Roda, or ask a question" aria-label="Search or ask" autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); onClose(); }
              else if (e.key === "ArrowDown") { e.preventDefault(); setOn((on + 1) % all.length); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setOn((on - 1 + all.length) % all.length); }
              else if (e.key === "Enter") { e.preventDefault(); all[on]?.run(); }
            }} />
          <kbd>Esc</kbd></label>
        <div className="gsl">
          {head && <p className="gsh">{head}</p>}
          {note && <p className="gse">{note}</p>}
          {rows.map(row)}
          {after.length > 0 && <><p className="gsh">Pages that may help</p>{after.map((r, i) => row(r, i + rows.length))}</>}
        </div>
      </div>
    </div>
  );
}
