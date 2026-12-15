import { useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { checkValue, closeExisting, ramp, roleThemes, starts, suggested, type Start } from "../data/making.ts";
import { go } from "../lib/router.ts";
import "./making.css";

/** Start a component, in two steps on one page. Picking a start is the next step; there is no Continue. */
export function NewComponentPage() {
  const [start, setStart] = useState<Start | null>(null);
  const [from, setFrom] = useState("Input");
  const s = starts.find((x) => x.id === start);
  const field = (label: string, value: string) => <Field label={label} value={value} />;
  return (
    <Page>
      <PageHead back={["Components", "/components"]} title="New component" meta={s ? undefined : "It starts as a private draft. Only you see it until you propose it."} />
      {!s ? (
        <Section title="Start from">
          <div className="mkopts">{starts.map((x) => (
            <button key={x.id} type="button" className="mkopt" onClick={() => setStart(x.id)}><Icon name={x.icon} /><b>{x.title}</b><span>{x.line}</span></button>
          ))}</div>
        </Section>
      ) : (
        <>
          <p className="mkfrom">Starting from {s.title.toLowerCase()}. <button type="button" className="clink" onClick={() => setStart(null)}>Change</button></p>
          {s.id === "similar" && <>
            <Section title="Which component?"><div className="mkpick" role="group" aria-label="Component">
              {["Input", "Select", "Menu"].map((c) => <button key={c} type="button" aria-pressed={from === c} onClick={() => setFrom(c)}>{c}</button>)}
              <button type="button" aria-pressed={false} onClick={() => go("/components")}>All 43</button>
            </div></Section>
            <Section title="What will be different?">{field("What will be different, in one sentence", "It opens a calendar to pick a delivery date")}</Section>
          </>}
          {s.id === "figma" && <Section title="Link to the frame" note={undefined}>
            {field("Link to the Figma frame", "figma.com/design/Checkout?node-id=41-207")}
            <p className="cmuted csmall">Gloo read it: a field and a calendar that shows one month.</p>
          </Section>}
          {s.id === "sentence" && <Section title="What do you need?">{field("What you need, in one sentence", "A date picker for delivery dates")}</Section>}
          <Section title="Close to what exists">
            <Rows>{closeExisting.map(([n, l, r]) => <Row key={n} label={n} mid={l} status={<button type="button" className="clink" onClick={() => go(r)}>Open</button>} />)}</Rows>
            <p className="cmuted csmall">If one of these does the job, use it. A new component is for when none does.</p>
          </Section>
          <Bottom note="It opens as a private draft. Nothing is proposed yet."><Button variant="primary" onClick={() => go("/components/new/canvas")}>Open in Canvas</Button></Bottom>
        </>
      )}
    </Page>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  const [v, setV] = useState(value);
  return <input className="mkin" type="text" value={v} onChange={(e) => setV(e.target.value)} aria-label={label} />;
}
const Bottom = ({ note, children }: { note: string; children: ReactNode }) => <div className="mkbot"><span className="cmuted csmall">{note}</span>{children}</div>;

/** A new token starts with one question: a value or a role. Gloo checks a value; people decide a role. */
export function NewTokenPage() {
  const toast = useToast();
  const [kind, setKind] = useState<"value" | "role">("value");
  const [hex, setHex] = useState(suggested[0]);
  const [typed, setTyped] = useState(suggested[0]);
  const ck = checkValue(hex);
  const pick = (h: string) => { setHex(h); setTyped(h); };
  return (
    <Page>
      <PageHead back={["Color", "/foundations/color"]} title="New token" />
      <Section title="What is it?">
        <div className="mkopts mkopts-2" role="radiogroup" aria-label="What is it">
          <button type="button" role="radio" aria-checked={kind === "value"} className="mkopt" onClick={() => setKind("value")}><b>A new value</b><span>A color or a size that does not exist yet. DesignOps approves it.</span></button>
          <button type="button" role="radio" aria-checked={kind === "role"} className="mkopt" onClick={() => setKind("role")}><b>A new role</b><span>A new meaning, such as “danger action”. Every theme must map it.</span></button>
        </div>
      </Section>
      {kind === "value" ? <>
        <Section title="The value">
          <div className="tkv">
            <label className="tksw" style={{ background: hex }} title="Pick a color"><input type="color" value={hex.toLowerCase()} onChange={(e) => pick(e.target.value.toUpperCase())} aria-label="Pick a color" /></label>
            <div className="tkvf">
              <input className="mkin tkhex" type="text" value={typed} aria-label="Value in hex" spellCheck={false}
                onChange={(e) => { setTyped(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) setHex(e.target.value.toUpperCase()); }} />
              <span className="cmuted csmall">Type a value, or click the color to pick one</span>
              <span className="cmuted csmall">Close to it, from Gloo</span>
              <div className="tkc" role="group" aria-label="Suggested values">{suggested.map((h) => <button key={h} type="button" aria-pressed={h === hex} aria-label={h} style={{ background: h }} onClick={() => pick(h)} />)}</div>
            </div>
          </div>
        </Section>
        <Section title="Where it goes">
          <div className="tkramp">{ramp.map(([n, v], i) => <span key={n} style={{ order: i * 2 }}><i style={{ background: `var(--color-${n.replace(".", "-")})` }} title={v} /><small>{n}</small></span>)}
            {ck.name && !ck.duplicate && <span className="tknew" style={{ order: ck.order }}><i style={{ background: hex }} /><small><b>{ck.name}</b> new</small></span>}
          </div>
          <p className="cmuted csmall">Gloo places it among the reds and names it. You can change the name.</p>
        </Section>
        <Section title="Gloo checked">
          <Rows>
            <Row label="Near duplicate" mid={ck.near} />
            <Row label="Scale" mid={ck.scale} />
            <Row label="Contrast" mid={ck.contrast} />
            <Row label="Name" mid={ck.duplicate ? "Nothing to name" : "Follows the names of the other reds"} />
          </Rows>
        </Section>
        <Bottom note="One approval from DesignOps."><Button variant="primary" disabled={ck.duplicate} onClick={() => toast(`Request for ${ck.name} sent to DesignOps.`)}>Request value</Button></Bottom>
      </> : <>
        <Section title="The role">
          <Rows>
            <Row label="Name" mid={<span className="tkname"><b>Danger action</b><code>action.danger.background</code></span>} />
            <Row label="What it is for" mid="The fill of an action that destroys something" />
          </Rows>
        </Section>
        <Section title="In each theme" note={undefined}>
          <Rows>{roleThemes.map(([t, p]) => <Row key={t} label={t} mid={<span className="tkmap"><i style={{ background: `var(--color-${p.replace(".", "-")})` }} />{p}</span>} />)}</Rows>
          <p className="cmuted csmall">Gloo suggested these. Each theme’s team confirms its own in review. Dark is mapped in the same way.</p>
        </Section>
        <Section title="Why a new role">
          <Field label="Why a new role" value="Error red is for messages. A destroying action needs its own, so the two can change apart." />
          <p className="cmuted csmall">This becomes a decision when the role is approved.</p>
        </Section>
        <Bottom note="A full proposal. Nothing uses the role until it is approved."><Button variant="primary" onClick={() => toast("Danger action is proposed. Each theme's team confirms its own color in review.")}>Propose role</Button></Bottom>
      </>}
    </Page>
  );
}
