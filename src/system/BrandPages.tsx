import { useState, type ReactNode } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { DdLabel, DdMark, Empty, Fold, Folds, Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { GMark, Lockup } from "../roda/Logo.tsx";
import "./brand.css";

// Brand (handoff 6): the list, Logo, Brand architecture and Tone of voice. Names, logos and rules are demo content.

type BrandId = "ginga" | "joga" | "rua";
const BRANDS: Record<BrandId, string> = { ginga: "Ginga", joga: "Ginga Joga", rua: "Ginga Rua" };

const THEME_OF: Record<BrandId, string> = { ginga: "default", joga: "joga", rua: "rua" };
/** Ginga's logo from the approved sheet: the lockup, the G alone, or the lockup on Limão. It sits in its theme's area, so Joga and Rua get their own face. */
export function Logo({ brand = "ginga", kind = "full" }: { brand?: BrandId; kind?: "full" | "mark" | "one" }) {
  return (
    <span className="blg" data-brand={brand} data-kind={kind} data-ds-theme={THEME_OF[brand]} data-mode="light">
      {kind === "mark" ? <span className="blg-mk"><GMark /></span> : <Lockup brand={brand} />}
    </span>
  );
}

/** Not designed: the agent view and Activity of brand pages reuse the token page's shapes. */
function Activity({ what, history }: { what: string; history: [string, string][] }) {
  return (
    <div className="tabp">
      <p className="cmuted">Nothing is in progress on {what}.</p>
      <Folds><Fold summary={`History, ${history.length} events`}><Rows>{history.map(([d, m]) => <Row key={d} label={d} mid={m} />)}</Rows></Fold></Folds>
    </div>
  );
}
const NoGuidelines = ({ about }: { about: string }) => {
  const toast = useToast();
  return <Empty title="No guidelines yet" why={`Longer guidance with examples: ${about}. People read it here, and agents get it with the page.`}
    write="Write guidelines" onWrite={() => toast("Opens the guidelines editor")} onAsk={() => toast("Gloo is drafting them. The draft comes to you as a proposal.")} />;
};
const Agent = ({ note, text }: { note: string; text: string }) => <div className="csec"><p className="cmuted csmall">{note}</p><pre className="cpre">{text}</pre></div>;
const Why = ({ label }: { label: string }) => {
  const toast = useToast();
  return <button type="button" className="clink" onClick={() => toast(`Opens the decision behind “${label}”`)}>Decision</button>;
};

// ---------- Brand ----------

const ASSETS: { id: string; name: string; say: string; count: string; route?: string; th: ReactNode }[] = [
  { id: "logo", name: "Logo", say: "The wordmark, the G alone, and a lockup for each brand", count: "3 versions", route: "/brand/logo", th: <Logo kind="mark" /> },
  { id: "arch", name: "Brand architecture", say: "How Ginga, Ginga Joga and Ginga Rua relate, and when each one is used", count: "3 brands", route: "/brand/architecture", th: <><i /><i /><i /></> },
  { id: "voice", name: "Tone of voice", say: "How Ginga writes, with examples for every moment", count: "4 traits", route: "/brand/voice", th: <i>Aa</i> },
  { id: "photo", name: "Photography", say: "Real people moving, on the street and on the pitch", count: "38 images", th: <><i /><i /></> },
  { id: "ill", name: "Illustration", say: "Simple line drawings for empty and success moments", count: "24 drawings", th: <i /> },
];

/** Brand: how Ginga looks and sounds. Rows in the shape of the Foundations list. */
export function BrandPage() {
  const toast = useToast();
  return (
    <Page>
      <PageHead title="Brand" meta="How Ginga looks and sounds." actions={<Button variant="primary" onClick={() => toast("Proposing an asset is not built yet")}>Propose an asset</Button>} />
      <div className="clist colls">{ASSETS.map((a) => (
        <button key={a.id} type="button" onClick={() => (a.route ? go(a.route) : toast(`${a.name} is not designed yet`))}>
          <span className="th bth" data-k={a.id}>{a.th}</span>
          <span className="prin-t"><b>{a.name}</b><small>{a.say}</small></span>
          <span className="crow-s">{a.count}</span>
        </button>
      ))}</div>
      <Folds><Fold summary="Need something that is not here?">
        <p>Propose a new asset, such as a sound or an icon style. Brand design reviews it, and every theme has to supply its own version.</p>
      </Fold></Folds>
    </Page>
  );
}

// ---------- Logo ----------

const LOGO_AGENT = `id: brand.logo
type: brand-asset
owner: team.brand-design
themes: [ginga, ginga-joga, ginga-rua]
drawing: one wordmark for every brand, drawn with strokes in one color
versions:
  - id: full
    use: First choice, wherever there is room.
    files: {svg: /brand/ginga/logo-full.svg, png: /brand/ginga/logo-full@2x.png}
  - id: mark
    use: The G alone, on Limão or on Areia 900. Under 120 pixels wide, and app icons.
    files: {svg: /brand/ginga/logo-mark.svg}
  - id: on-limao
    use: Campaigns and packaging, Areia 900 on Limão.
    files: {svg: /brand/ginga/logo-on-limao.svg}
lockups:
  ginga-joga: the wordmark leans 12 degrees forward, then "Joga" in Barlow Condensed 800 italic capitals
  ginga-rua: the wordmark stays upright, then "Rua" in Caprasimo
rules:
  - id: clear-space
    severity: must
    rule: Keep the height of the G free on every side.
    why: The logo is recognized by its shape, and crowding hides it.
  - id: min-size
    severity: must
    rule: Never under 14 pixels tall on a screen.
  - id: no-redraw
    severity: must
    rule: Use the files. Never redraw, recolor or stretch the logo.
    why: An agent that draws the logo from memory draws a different logo.`;

type LTab = "use" | "guide" | "files" | "act";

export function LogoPage() {
  const toast = useToast();
  const [tab, setTab] = useState<LTab>("use");
  const [agentView, setAgentView] = useAgentView();
  const [brand, setBrand] = useState<BrandId>("ginga");
  const dl = <Button variant="quiet" size="sm" onClick={() => toast("Downloads the files")}>Download</Button>;
  let body;
  if (agentView && tab === "use") body = <Agent note="What an agent gets. It is told where the files are and that it must never draw the logo itself." text={LOGO_AGENT} />;
  else if (tab === "use") body = (
    <div className="tabp">
      <div className="blg-use">
        <div className="blg-box"><div className="blg-t" data-bg="light"><Logo brand={brand} /></div><div className="blg-t" data-bg="dark"><Logo brand={brand} /></div></div>
        <div className="tok-ctrl"><span className="cmuted csmall">Theme</span>
          <Segmented label="Theme" value={brand} options={(Object.keys(BRANDS) as BrandId[]).map((b) => ({ value: b, label: BRANDS[b] }))} onChange={setBrand} /></div>
      </div>
      <Section title="Which one to use">
        <div className="bvers">{([["full", "Full logo", "First choice, wherever there is room"], ["mark", "Mark", "The G alone. Under 120 pixels wide, and app icons"], ["one", "On Limão", "Campaigns and packaging"]] as const).map(([k, n, w]) => (
          <div key={k}><span className="bvth"><Logo brand={brand} kind={k} /></span><span className="prin-t"><b>{n}</b><small>{w}</small></span><span className="bv-a">{dl}</span></div>
        ))}</div>
      </Section>
      <Section title="Always">
        <Rows>
          <Row label="Leave it room" mid={<span className="cmuted">The height of the G, free on every side</span>} />
          <Row label="Keep it readable" mid={<span className="cmuted">Never under 14 pixels tall on a screen</span>} />
          <Row label="One wordmark" mid={<span className="cmuted">Joga leans it 12 degrees and adds its word. Rua keeps it upright</span>} />
          <Row label="Use the files" mid={<span className="cmuted">Never redraw, recolor or stretch it</span>} status={<Why label="Use the files" />} />
        </Rows>
      </Section>
      <Section title="Never">
        <div className="bdonts">
          <figure><div className="bdt ddf" data-dd="dont"><span className="bd-str"><Logo brand={brand} /></span></div><figcaption><DdMark k="dont" />Stretched</figcaption></figure>
          <figure><div className="bdt ddf" data-dd="dont"><span className="bd-col"><Logo brand={brand} /></span></div><figcaption><DdMark k="dont" />In another color</figcaption></figure>
          <figure><div className="bdt ddf" data-dd="dont" data-busy><Logo brand={brand} /></div><figcaption><DdMark k="dont" />On a busy photo</figcaption></figure>
        </div>
      </Section>
    </div>
  );
  else if (tab === "guide") body = <NoGuidelines about="the logo beside a partner's logo, in an app icon, in print" />;
  else if (tab === "files") body = (
    <div className="tabp">
      <Section title={<span className="bhead">Files<Button size="sm" onClick={() => toast("Downloads every file")}>Download all</Button></span>}>
        <Rows>
          <Row label="SVG" mid={<span className="cmuted">For screens and anything that scales</span>} status="3 files" />
          <Row label="PNG" mid={<span className="cmuted">At 1x, 2x and 3x, with a clear background</span>} status="9 files" />
          <Row label="PDF" mid={<span className="cmuted">For print, in CMYK</span>} status="3 files" />
        </Rows>
        <p className="cmuted csmall">The files come from the “Ginga brand” file in Figma. A change there arrives as a proposal.</p>
      </Section>
    </div>
  );
  else body = <Activity what="the logo" history={[["9 Dec", "Lockups for Ginga Joga and Ginga Rua, by Brand design"], ["14 Mar", "Created by Leandro"]]} />;
  return (
    <ObjectPage back={["Brand", "/brand"]} title="Logo" purpose="The wordmark and the G." meta="Looked after by Brand design."
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("A change to the logo arrives from Figma as a proposal")}
      tabs={[{ value: "use", label: "Use" }, { value: "guide", label: "Guidelines" }, { value: "files", label: "Files" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

// ---------- Brand architecture ----------

const ARCH_AGENT = `id: brand.architecture
type: brand-asset
owner: team.brand-design
brands:
  - id: ginga
    parent: null
    theme: theme.default
    for: Sneakers, shoes and clothes for everyone.
    use_when: Everything, unless another brand claims it.
  - id: ginga-joga
    parent: ginga
    theme: theme.joga
    for: Sport. Running, football and training.
    use_when: [the Joga section, Joga emails, Joga campaigns]
  - id: ginga-rua
    parent: ginga
    theme: theme.rua
    for: Street and casual wear.
    use_when: [the Rua section, Rua drops, lookbooks]
rules:
  - id: shared-place
    severity: must
    rule: In a place shared by two brands, use the main brand. Never two logos side by side.
  - id: shared
    severity: must
    rule: Every brand keeps the mark, type, spacing, components and the four voice traits.
  - id: may-change
    severity: may
    rule: A brand may change color, the word after "Ginga", photography and added vocabulary.
if_unsure: Ask which brand the work is for. Do not guess from the product name.`;

function BrandCard({ brand, say, theme }: { brand: BrandId; say: string; theme: string }) {
  return (
    <div className="bcard">
      <div className="bcard-t"><Logo brand={brand} /></div>
      <div className="bcard-b"><b>{BRANDS[brand]}</b><span className="cmuted">{say}</span><button type="button" className="clink csmall" onClick={() => go("/themes")}>{theme}</button></div>
    </div>
  );
}

type ATab = "brands" | "guide" | "act";

export function BrandArchitecturePage() {
  const toast = useToast();
  const [tab, setTab] = useState<ATab>("brands");
  const [agentView, setAgentView] = useAgentView();
  let body;
  if (agentView && tab === "brands") body = <Agent note="What an agent gets. It can answer “which brand is this for” before it picks a theme, a logo or a word." text={ARCH_AGENT} />;
  else if (tab === "brands") body = (
    <div className="tabp">
      <div className="btree">
        <div className="btop"><BrandCard brand="ginga" say="The main brand. Sneakers, shoes and clothes for everyone." theme="Ginga theme" /></div>
        <svg className="bln" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden><path d="M50 0V16M25 16H75M25 16V32M75 16V32" /></svg>
        <div className="bkids">
          <BrandCard brand="joga" say="For sport: running, football and training." theme="Joga theme" />
          <BrandCard brand="rua" say="For street and casual wear." theme="Rua theme" />
        </div>
      </div>
      <Section title="When to use each">
        <Rows>
          <Row label="Ginga" mid="Everything, unless a row below says otherwise" />
          <Row label="Ginga Joga" mid="The Joga section, its emails and its campaigns" />
          <Row label="Ginga Rua" mid="The Rua section, its drops and lookbooks" />
          <Row label="A shared place" mid="The main brand. Never two logos side by side." status={<Why label="A shared place" />} />
        </Rows>
      </Section>
      <Section title="What they share, and what may change">
        <Rows>
          <Row label="Always shared" mid={<span className="cmuted">The mark, type, spacing, components and the four voice traits</span>} />
          <Row label="A brand may change" mid={<span className="cmuted">Color, the word after “Ginga”, photography and added vocabulary</span>} />
          <Row label="A new brand" mid={<span className="cmuted">Starts as a proposal to Brand design, and gets its own theme</span>} />
        </Rows>
      </Section>
    </div>
  );
  else if (tab === "guide") body = <NoGuidelines about="a campaign that covers two brands, partner logos, naming a new product" />;
  else body = <Activity what="the brand architecture" history={[["2 Sep", "Ginga Rua added by Brand design"], ["14 Mar", "Created by Leandro"]]} />;
  return (
    <ObjectPage back={["Brand", "/brand"]} title="Brand architecture" purpose="How Ginga's brands relate, and when each one is used." meta="Looked after by Brand design."
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Editing the brand architecture comes later in the prototype")}
      tabs={[{ value: "brands", label: "Brands" }, { value: "guide", label: "Guidelines" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

// ---------- Tone of voice ----------

const VOICE_AGENT = `id: brand.voice
type: guideline
owner: team.content-design
traits:
  - id: direct
    severity: must
    rule: Say it straight, in the fewest words.
    why: People read Ginga on a phone, between other things.
    do: Your size is back.
    dont: We are pleased to inform you that the item is available again.
  - id: warm
    severity: should
    rule: Talk like a friend at the shop counter, with "you" and "we".
    do: We kept your bag for you.
    dont: The bag has been saved by the system.
  - id: playful
    severity: may
    rule: One light touch per screen. Never in errors or about money.
    do: Ready for the street.
    dont: Oops!! Your card was declined :(
  - id: brazilian
    severity: must
    rule: Write the way people in Brazil buy, in reais, Brazilian sizes and instalments.
    why: A price in another currency or a size people do not wear makes Ginga feel foreign.
    do: R$ 599, or 10 of R$ 59,90
    dont: $119.99, or 4 payments
moments:
  error: Say what happened, then what to do next.
  empty: Say what will be here, and offer the first step.
  success: Confirm in a few words. No celebration.
  waiting: Say what is happening if it takes more than a second.
words:
  - {say: bag, not: cart}
  - {say: sneakers, not: trainers}
  - {say: sign in, not: log in}
  - {say: delivery, not: shipping}`;

/** The four traits. Don't examples are quoted as written, so they keep their own punctuation. */
export const traits: [string, string, string, string][] = [
  ["Direct", "Say it straight, in the fewest words", "Your size is back.", "We are pleased to inform you that the item is available again."],
  ["Warm", "Talk like a friend at the shop counter", "We kept your bag for you.", "The bag has been saved by the system."],
  ["A little playful", "One light touch per screen, never in errors or about money", "Ready for the street.", "Oops!! Your card was declined :("],
  ["Brazilian", "Reais, Brazilian sizes and instalments", "R$ 599, or 10 of R$ 59,90", "$119.99, or 4 payments"],
];

type VTab = "voice" | "words" | "act";

export function VoicePage() {
  const toast = useToast();
  const [tab, setTab] = useState<VTab>("voice");
  const [agentView, setAgentView] = useAgentView();
  const [text, setText] = useState("Your payment could not be processed at this time.");
  const [checked, setChecked] = useState(false);
  let body;
  if (agentView && tab === "voice") body = <Agent note="What an agent gets before it writes a word. Every trait travels with its why and one example of each kind." text={VOICE_AGENT} />;
  else if (tab === "voice") body = (
    <div className="tabp">
      <Section title="Four traits">
        <div className="btraits">{traits.map(([n, l, d, x]) => (
          <div key={n} className="btrait">
            <div className="prin-t"><b>{n}</b><small>{l}</small></div>
            <div className="bdd"><p className="ddf" data-dd="do"><DdLabel k="do" />{d}</p><p className="ddf" data-dd="dont"><DdLabel k="dont" />{x}</p></div>
          </div>
        ))}</div>
      </Section>
      <Section title="By moment">
        <Rows>
          <Row label="Something went wrong" mid="Say what happened, then what to do next" />
          <Row label="Nothing here yet" mid="Say what will be here, and offer the first step" />
          <Row label="It worked" mid="Confirm in a few words, with no celebration" />
          <Row label="Waiting" mid="Say what is happening if it takes more than a second" />
        </Rows>
      </Section>
      <Section title="Try a sentence">
        <form className="btry" onSubmit={(e) => { e.preventDefault(); setChecked(true); }}>
          <input type="text" value={text} onChange={(e) => { setText(e.target.value); setChecked(false); }} aria-label="A sentence to check" />
          <Button type="submit">Check</Button>
        </form>
        {checked && <div className="bout" role="status"><p><b>We could not charge your card. Try another one.</b></p><p className="cmuted csmall">Direct: “could not be processed” hides who did what, and now it says what to do next. Playful stays out, because this is about money.</p></div>}
      </Section>
    </div>
  );
  else if (tab === "words") body = (
    <div className="tabp">
      <Section title="Words we use">
        <Rows>
          <Row label="bag" mid={<span className="cmuted">not cart</span>} />
          <Row label="sneakers" mid={<span className="cmuted">not trainers</span>} />
          <Row label="sign in" mid={<span className="cmuted">not log in</span>} />
          <Row label="delivery" mid={<span className="cmuted">not shipping</span>} status={<Why label="delivery" />} />
        </Rows>
      </Section>
    </div>
  );
  else body = <Activity what="the voice" history={[["9 Dec", "Rewritten for Ginga by Content design"], ["14 Mar", "Created by Leandro"]]} />;
  return (
    <ObjectPage back={["Brand", "/brand"]} title="Tone of voice" purpose="How Ginga writes: direct, warm, a little playful, and Brazilian." meta="Looked after by Content design."
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Editing the voice comes later in the prototype")}
      tabs={[{ value: "voice", label: "Voice" }, { value: "words", label: "Vocabulary" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}
