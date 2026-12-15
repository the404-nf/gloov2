import { useEffect, useRef, useState } from "react";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { cssVar, label, px as tokenPx, short, tokens, whyHidden, type Tok } from "../lib/tokens.ts";
import { allowed, CTX, isPending, pxOf, type Ctx, type Draft } from "./model.ts";

/** Only the tokens made for this field. Searching for one that exists elsewhere explains why it is not here. */
export function TokenPicker({ d, mode, theme, ctx, current, onPick, onRequest, onClose }: {
  d: Draft; mode?: string; theme?: string; ctx: Ctx; current: string; onPick: (t: string) => void; onRequest: (q: string) => void; onClose: () => void;
}) {
  const c = CTX[ctx];
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: "nearest" }); }, []);
  useEffect(() => {
    const down = (e: PointerEvent) => { if (!ref.current?.parentElement?.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [onClose]);
  const list = allowed(ctx, d);
  const pool = tokens.filter((t) => t.path.startsWith(c.prefix) && (c.kind === "color" ? t.type === "color" : true));
  const hiddenN = pool.length - list.filter((t) => !["transparent", "none"].includes(t) && !isPending(d, t)).length;
  const s = q.trim().toLowerCase();
  const match = (t: string) => !s || label(t).toLowerCase().includes(s) || String(pxOf(d, t)) === s;
  const shown = list.filter(match);
  const outside: Tok[] = s ? pool.filter((t) => !list.includes(t.path) && (label(t.path).toLowerCase().includes(s) || (c.kind !== "color" && String(tokenPx(t.path)) === s))).slice(0, 2) : [];
  const sw = (t: string) => t === "transparent" || t === "none" ? <span className="tk-sw tk-none" /> : <span className="tk-sw" data-mode={mode} data-ds-theme={theme} style={{ background: cssVar(t) }} />;
  return (
    <div ref={ref} className="tkpop" onClick={(e) => e.stopPropagation()}>
      <div className="tkpop-h"><b>{c.title}</b><small>Only tokens made for this. {hiddenN} others exist and stay out of the way.</small></div>
      <input className="tkpop-q" autoFocus placeholder="Search by name or value" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tokens"
        onKeyDown={(e) => { if (e.key === "Enter" && shown[0]) onPick(shown[0]); }} />
      <div className="tkpop-l">
        {shown.map((t) => (
          <button key={t} className="tkpop-it" data-on={t === current || undefined} onClick={() => onPick(t)}>
            {c.kind === "color" ? sw(t) : c.kind === "space" ? <span className="tk-bar" style={{ width: Math.max(2, pxOf(d, t) * 2) }} /> : <span className="tk-rad" style={{ borderTopLeftRadius: pxOf(d, t) }} />}
            <span className="tkpop-n">{c.kind === "color" ? short(t) : label(t)}</span>
            {isPending(d, t) && <Badge tone="warning">Requested</Badge>}
            {c.kind !== "color" && <span className="tkpop-v">{pxOf(d, t)}</span>}
          </button>
        ))}
        {outside.map((t) => <div key={t.path} className="tkpop-ex"><b className="t-code">{c.kind === "color" ? short(t.path) : label(t.path)}</b> exists, but it's for {whyHidden(t)}.</div>)}
        {s && !shown.length && !outside.length && <div className="tkpop-ex">Nothing called "{q}" fits here. You can request it below.</div>}
      </div>
      <div className="tkpop-f"><Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} onClick={() => onRequest(q)}>Need another value? Request a token</Button></div>
    </div>
  );
}
