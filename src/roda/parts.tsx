// Roda's components, as Ginga's store uses them (handoff 15, Part 3).
// They take every value from the semantic tokens, so inside a [data-ds-theme] area they follow Ginga, Ginga Joga or Ginga Rua.
// Gloo's own interface never uses these. Part 4 builds the patterns from them.
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../components/Icon.tsx";
import { reais } from "../data/roda.ts";
export { reais };
import "./parts.css";

/** A drawn sneaker standing in for a product photo. Real images are not designed yet. */
export function Shoe({ tone = 0 }: { tone?: number }) {
  return (
    <svg className="rd-shoe" data-tone={tone} viewBox="0 0 200 110" aria-hidden>
      <path className="s1" d="M14 78c0-10 6-14 14-16l30-8c8-2 12-8 18-20l8-14c2-4 8-5 12-2l6 5c10 9 24 20 44 26l26 8c10 3 14 9 14 17v6H14z" />
      <path className="s2" d="M14 80h172v8c0 4-3 7-7 7H21c-4 0-7-3-7-7z" />
      <circle className="s4" cx="92" cy="44" r="3.5" /><circle className="s4" cx="82" cy="54" r="3.5" /><circle className="s4" cx="71" cy="62" r="3.5" />
    </svg>
  );
}

export function Badge({ tone = "accent", children }: { tone?: "accent" | "neutral" | "sale"; children: ReactNode }) {
  return <span className="rd-badge" data-tone={tone}>{children}</span>;
}

export function Price({ value, old, parts, size = "md" }: { value: number; old?: number; parts?: number; size?: "sm" | "md" | "lg" }) {
  return (
    <span className="rd-price" data-size={size}>
      <span className="rd-price-r">
        <b>{reais(value)}</b>
        {old !== undefined && <s aria-label={`was ${reais(old)}`}>{reais(old)}</s>}
      </span>
      {parts && <small>or {parts} of {reais(value / parts)}, no interest</small>}
    </span>
  );
}

/** Stars on the web. In a chat the same contract renders as a sentence. */
export function Rating({ value, count, channel = "web" }: { value: number; count: number; channel?: "web" | "chat" }) {
  if (channel === "chat") return <span className="rd-rate-say">Rated {String(value).replace(".", ",")} out of 5 by {count} buyers.</span>;
  return (
    <span className="rd-rate" role="img" aria-label={`Rated ${value} out of 5 by ${count} buyers`}>
      <span className="rd-stars">{[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden><defs><clipPath id={`rs${i}-${Math.round(value * 10)}`}><rect width={Math.max(0, Math.min(1, value - i)) * 20} height="20" /></clipPath></defs>
          <path className="e" d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 15l-5.3 2.9 1.2-6L1.4 7.8l6-.7z" />
          <path className="f" clipPath={`url(#rs${i}-${Math.round(value * 10)})`} d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 15l-5.3 2.9 1.2-6L1.4 7.8l6-.7z" /></svg>
      ))}</span>
      <small>{String(value).replace(".", ",")} ({count})</small>
    </span>
  );
}

/** Arrow keys move along a row of choices, the way a radio group works. */
function rovingKeys(e: KeyboardEvent<HTMLElement>) {
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  if (!(e.key in keys)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const n = items[(i + keys[e.key] + items.length) % items.length];
  n.focus(); n.click();
}

export type SizeState = "in" | "out" | "last";
/** Sizes in stock. Sold out stays visible and can't be picked; the last one says so in words. */
export function SizePicker({ sizes, value, onChange }: { sizes: [string, SizeState][]; value?: string; onChange?: (s: string) => void }) {
  const [own, setOwn] = useState(value);
  const v = onChange ? value : own;
  const set = onChange ?? setOwn;
  const last = sizes.find(([s, st]) => st === "last" && s === v);
  return (
    <div className="rd-field">
      <span className="rd-lbl">Size{v ? <>: <b>{v}</b></> : null}</span>
      <div className="rd-sizes" role="radiogroup" aria-label="Size" onKeyDown={rovingKeys}>
        {sizes.map(([s, st]) => (
          <button key={s} type="button" role="radio" aria-checked={s === v} tabIndex={s === v || (!v && s === sizes.find(([, x]) => x !== "out")?.[0]) ? 0 : -1}
            disabled={st === "out"} data-st={st} aria-label={st === "out" ? `${s}, sold out` : st === "last" ? `${s}, last one` : s} onClick={() => set(s)}>{s}</button>
        ))}
      </div>
      {last ? <span className="rd-help" data-tone="warn">Only 1 left in {last[0]}</span> : <span className="rd-help">Crossed out means sold out</span>}
    </div>
  );
}

export type Swatch = { name: string; color: string };
/** A color always has its name: on screen beside the dots, and for screen readers on each one. */
export function Swatches({ colors, value, onChange }: { colors: Swatch[]; value?: string; onChange?: (c: string) => void }) {
  const [own, setOwn] = useState(value ?? colors[0].name);
  const v = onChange ? value ?? colors[0].name : own;
  const set = onChange ?? setOwn;
  return (
    <div className="rd-field">
      <span className="rd-lbl">Color: <b>{v}</b></span>
      <div className="rd-sw" role="radiogroup" aria-label="Color" onKeyDown={rovingKeys}>
        {colors.map((c) => <button key={c.name} type="button" role="radio" aria-checked={c.name === v} aria-label={c.name} title={c.name} tabIndex={c.name === v ? 0 : -1}
          onClick={() => set(c.name)}><i style={{ background: c.color }} /></button>)}
      </div>
    </div>
  );
}

/** How many. Buttons for touch, arrow keys and typing for the keyboard. Never under 1 or over what is in stock. */
export function QtyStepper({ value, max = 5, onChange, label = "Quantity" }: { value?: number; max?: number; onChange?: (n: number) => void; label?: string }) {
  const [own, setOwn] = useState(value ?? 1);
  const v = onChange ? value ?? 1 : own;
  const set = (n: number) => { const c = Math.max(1, Math.min(max, n)); (onChange ?? setOwn)(c); };
  return (
    <span className="rd-qty" role="group" aria-label={label}>
      <button type="button" aria-label="One less" disabled={v <= 1} onClick={() => set(v - 1)}><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 7h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>
      <input inputMode="numeric" aria-label={label} value={v}
        onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) set(n); }}
        onKeyDown={(e) => { if (e.key === "ArrowUp") { e.preventDefault(); set(v + 1); } if (e.key === "ArrowDown") { e.preventDefault(); set(v - 1); } }} />
      <button type="button" aria-label="One more" disabled={v >= max} onClick={() => set(v + 1)}><Icon name="plus" size={14} /></button>
    </span>
  );
}

/** Photos of one product. Arrow keys move between them, and the count is said in words. */
export function Gallery({ count = 4, name = "Roda Low" }: { count?: number; name?: string }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const go = (n: number) => setI((n + count) % count);
  return (
    <div className="rd-gal" ref={ref} tabIndex={0} role="region" aria-roledescription="gallery" aria-label={`${name}, photo ${i + 1} of ${count}`}
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}>
      <div className="rd-gal-m"><Shoe tone={i % 3} />
        <button type="button" className="rd-gal-a" data-side="l" aria-label="Previous photo" onClick={() => go(i - 1)}><Icon name="back" size={14} /></button>
        <button type="button" className="rd-gal-a" data-side="r" aria-label="Next photo" onClick={() => go(i + 1)}><Icon name="arrow" size={14} /></button>
        <span className="rd-gal-n">{i + 1} of {count}</span>
      </div>
      <div className="rd-gal-t">{Array.from({ length: count }, (_, n) => (
        <button key={n} type="button" aria-label={`Photo ${n + 1}`} aria-current={n === i || undefined} tabIndex={-1} onClick={() => setI(n)}><Shoe tone={n % 3} /></button>
      ))}</div>
    </div>
  );
}

export type Product = { name: string; price: number; old?: number; parts?: number; badge?: string; rating?: [number, number]; tone?: number; line?: string };
/** A product: its photo, name, price and rating. The whole card opens the product. */
export function ProductCard({ p, onOpen }: { p: Product; onOpen?: () => void }) {
  return (
    <article className="rd-pc">
      <div className="rd-pc-i"><Shoe tone={p.tone} />{p.badge && <span className="rd-pc-b"><Badge tone={p.badge === "Sale" ? "sale" : "accent"}>{p.badge}</Badge></span>}</div>
      <div className="rd-pc-t">
        <h3 className="rd-title"><a href="#" onClick={(e) => { e.preventDefault(); onOpen?.(); }}>{p.name}</a></h3>
        {p.line && <small>{p.line}</small>}
        {p.rating && <Rating value={p.rating[0]} count={p.rating[1]} />}
        <Price value={p.price} old={p.old} parts={p.parts} size="sm" />
      </div>
    </article>
  );
}

export function SearchField({ placeholder = "Find shoes and clothes", value = "" }: { placeholder?: string; value?: string }) {
  const [q, setQ] = useState(value);
  return (
    <label className="rd-search"><Icon name="search" size={16} />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Search" />
      {q && <button type="button" aria-label="Clear" onClick={() => setQ("")}><Icon name="close" size={14} /></button>}
    </label>
  );
}

export function Chip({ children, on, onClick }: { children: ReactNode; on?: boolean; onClick?: () => void }) {
  const [own, setOwn] = useState(!!on);
  const v = onClick ? !!on : own;
  return <button type="button" className="rd-chip" aria-pressed={v} onClick={onClick ?? (() => setOwn(!own))}>{v && <Icon name="check" size={12} />}{children}</button>;
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav className="rd-bc" aria-label="Breadcrumb"><ol>{items.map((x, i) => (
      <li key={x}>{i < items.length - 1 ? <><a href="#" onClick={(e) => e.preventDefault()}>{x}</a><Icon name="chev" size={12} /></> : <span aria-current="page">{x}</span>}</li>
    ))}</ol></nav>
  );
}

export function Accordion({ items, open = 0 }: { items: [string, ReactNode][]; open?: number }) {
  return <div className="rd-acc">{items.map(([t, c], i) => <details key={t} open={i === open}><summary>{t}<Icon name="down" size={14} /></summary><div>{c}</div></details>)}</div>;
}

export function Steps({ steps, at }: { steps: string[]; at: number }) {
  return (
    <ol className="rd-steps" aria-label="Steps">{steps.map((s, i) => (
      <li key={s} data-st={i < at ? "done" : i === at ? "now" : "next"} aria-current={i === at ? "step" : undefined}>
        <i>{i < at ? <Icon name="check" size={12} /> : i + 1}</i><span>{s}</span></li>
    ))}</ol>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "success" | "warning" | "danger"; title: string; children?: ReactNode }) {
  return <div className="rd-notice" data-tone={tone} role={tone === "danger" ? "alert" : "status"}><Icon name={tone === "success" ? "check" : tone === "info" ? "clock" : "warn"} size={16} /><span><b>{title}</b>{children && <> {children}</>}</span></div>;
}

export function Toast({ children, action }: { children: ReactNode; action?: string }) {
  return <div className="rd-toast" role="status"><span>{children}</span>{action && <button type="button">{action}</button>}</div>;
}

export function Input({ label, value = "", placeholder, help, error, type = "text" }: { label: string; value?: string; placeholder?: string; help?: string; error?: string; type?: string }) {
  const [v, setV] = useState(value);
  return (
    <label className="rd-input" data-error={error ? true : undefined}>
      <span className="rd-lbl">{label}</span>
      <input type={type} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} aria-invalid={error ? true : undefined} />
      {(error || help) && <span className="rd-help" data-tone={error ? "danger" : undefined}>{error ?? help}</span>}
    </label>
  );
}

export function Select({ label, options, value }: { label: string; options: string[]; value?: string }) {
  return (
    <label className="rd-input"><span className="rd-lbl">{label}</span>
      <span className="rd-sel"><select defaultValue={value}>{options.map((o) => <option key={o}>{o}</option>)}</select><Icon name="down" size={14} /></span>
    </label>
  );
}

export function Checkbox({ children, on }: { children: ReactNode; on?: boolean }) {
  return <label className="rd-check"><input type="checkbox" defaultChecked={on} /><i><Icon name="check" size={12} /></i><span>{children}</span></label>;
}

export function Radio({ name, options, value }: { name: string; options: [string, string?][]; value?: string }) {
  return (
    <div className="rd-radios" role="radiogroup">{options.map(([o, sub]) => (
      <label key={o} className="rd-radio"><input type="radio" name={name} defaultChecked={o === value} /><i /><span>{o}{sub && <small>{sub}</small>}</span></label>
    ))}</div>
  );
}

/** A dialog as it shows on the page: drawn in place, so the preview does not cover Gloo. */
export function DialogBox({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return <div className="rd-dialog" role="dialog" aria-label={title}><h3 className="rd-title">{title}</h3><div className="rd-dialog-b">{children}</div><div className="rd-dialog-a">{actions}</div></div>;
}

export function MenuList({ items }: { items: [string, string?][] }) {
  return <div className="rd-menu" role="menu">{items.map(([x, k]) => <button key={x} type="button" role="menuitem" data-k={k}>{x}</button>)}</div>;
}

export type Line = [string, string, boolean?];
export function OrderSummary({ lines, total, parts }: { lines: Line[]; total: number; parts?: number }) {
  return (
    <div className="rd-sum">
      <dl>{lines.map(([a, b, good]) => <div key={a}><dt>{a}</dt><dd data-good={good || undefined}>{b}</dd></div>)}</dl>
      <div className="rd-sum-t"><span>Total</span><Price value={total} parts={parts} /></div>
    </div>
  );
}

export function CartItem({ p, size, color, qty = 1 }: { p: Product; size: string; color: string; qty?: number }) {
  const [n, setN] = useState(qty);
  return (
    <div className="rd-ci">
      <div className="rd-ci-i"><Shoe tone={p.tone} /></div>
      <div className="rd-ci-t">
        <b>{p.name}</b>
        <small>Size {size}, {color}</small>
        <span className="rd-ci-a"><QtyStepper value={n} onChange={setN} label={`Quantity of ${p.name}`} /><button type="button" className="rd-link">Remove</button></span>
      </div>
      <Price value={p.price * n} size="sm" />
    </div>
  );
}
