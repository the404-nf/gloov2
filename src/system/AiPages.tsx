import { useState, type ReactNode } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { useVersionView, type VersionSet } from "../lib/versions.ts";
import { Button } from "../components/Button.tsx";
import { Group, Groups, Item, Items, Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { assetRoute, benchResult, rodaGuide, findAssets, reviewScreen, skillRel, type Runnable } from "../data/ai.ts";
import { knowledgeRel, research } from "../data/knowledge.ts";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { useReview } from "../review/useReview.ts";
import { ConnectIt } from "./TeamJobs.tsx";
import { RelationsTab } from "./ObjectTabs.tsx";
import "./ai.css";


/** AI assets: what agents on Roda work with. Agents people work with live in Team. */
export function AiAssetsPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const groups = findAssets(q);
  const propose = () => toast("Proposing an asset is not built yet");
  return (
    <Page>
      <PageHead title="AI assets" meta="What agents on Roda work with: skills, sub-agents and knowledge." actions={<Button variant="primary" onClick={propose}>Propose an asset</Button>} />
      <label className="cfind jfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search AI assets" aria-label="Search AI assets" autoComplete="off" /></label>
      {groups.length ? (
        <Groups key={q.trim() ? "q" : "all"}>
          {groups.map((g) => (
            <Group key={g.title} title={g.title} count={g.items.length}>
              <div className="gbody airows">
                {g.note && <p className="cmuted csmall">{g.note}</p>}
                <Rows>{g.items.map((a) => (
                  <Row key={a.name} label={a.name} mid={<span className="cmuted">{a.line}</span>} status={a.note?.[0]} tone={a.note?.[1]}
                    onClick={() => (a.route ? go(a.route) : toast(`${a.name} has no page yet. Review a screen does.`))} />
                ))}</Rows>
              </div>
            </Group>
          ))}
        </Groups>
      ) : (
        <div className="cempty">
          <p><b>Nothing matches.</b> <span className="cmuted">It may not exist yet.</span></p>
          <div className="cempty-a"><Button size="sm" onClick={propose}>Propose an asset</Button></div>
        </div>
      )}
    </Page>
  );
}

// ---------- Tabs a skill and an agent share ----------

function Steps({ r }: { r: Runnable }) {
  return (
    <div className="tabp">
      <p className="cmuted csmall">What the {r.kind} {r.kind === "skill" ? "tells an agent" : "is told"}{r.kind === "skill" ? " to do" : ""}, in order. A change to these lines is a proposal, and runs the examples first. Agent view shows the same steps as the agent gets them.</p>
      <ol className="aisteps">{r.steps.map(([b, s]) => <li key={b}><b>{b}</b><span>{s}</span></li>)}</ol>
    </div>
  );
}

function Examples({ r }: { r: Runnable }) {
  const toast = useToast();
  return (
    <div className="tabp">
      <Section title={<span className="bhead">Examples it must pass<Button size="sm" onClick={() => toast("Adding an example is not built yet")}>Add an example</Button></span>} note={r.examplesSay}>
        <Rows>{r.examples.map(([l, m]) => <Row key={l} label={l} mid={<span className="cmuted">{m}</span>} />)}</Rows>
      </Section>
    </div>
  );
}

/** A test bench, not a conversation: one input against a chosen version or the draft, or all the examples. */
function TryIt({ r, current }: { r: Runnable; current: number }) {
  const [ver, setVer] = useState<string>(String(current));
  const [input, setInput] = useState(r.tryInput);
  const [out, setOut] = useState<{ what: "run" | "examples"; text: [string, string] } | null>(null);
  const v = ver === "draft" ? "draft" : Number(ver);
  const run = (what: "run" | "examples") => setOut({ what, text: benchResult(r, v, what) });
  const result = (what: "run" | "examples") => out?.what === what && (
    <div className="bout" role="status"><p>{r.kind === "skill" || what === "examples" ? <b>{out.text[0]}</b> : <>{out.text[0]} <span className="airef"><button type="button" className="clink" onClick={() => go("/components/button")}>Button</button><button type="button" className="clink" onClick={() => go("/proposals/p-142")}>Proposal</button></span></>}</p><p className="cmuted csmall">{out.text[1]}</p></div>
  );
  const versions = r.versions.slice(0, 2).map(([n]) => ({ value: String(n), label: n === current ? `Version ${n}, current` : `Version ${n}` }));
  return (
    <div className="tabp">
      <Section title={r.tryTitle}>
        <div className="tok-ctrl"><span className="cmuted csmall">Run with</span>
          <Segmented label="Version" value={ver} options={[...versions, { value: "draft", label: "Your draft" }]} onChange={(x) => { setVer(x); setOut(null); }} /></div>
        <form className="btry" onSubmit={(e) => { e.preventDefault(); run("run"); }}>
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} aria-label={r.tryLabel} />
          <Button type="submit">Run</Button>
        </form>
        {result("run")}
      </Section>
      <Section title="Run the examples" note={`Before proposing a change, run your draft against the ${r.examples.length === 6 ? "six" : r.examples.length} examples.`}>
        <div><Button onClick={() => run("examples")}>Run the six examples</Button></div>
        {result("examples")}
      </Section>
      <p className="cmuted csmall">{r.kind === "skill" ? "Nothing you try here is saved or sent to anyone. It runs on Ginga's own model." : "This is a test bench, not the place to work with the agent. Nothing you try here is saved, sent or proposed."}</p>
    </div>
  );
}

/** A skill's or an agent's versions are whole numbers. The dates are demo content. */
const SKILL_DATES: Record<number, string> = { 4: "28 Nov", 3: "6 Nov", 2: "14 Oct", 1: "2 Sep" };
const AGENT_DATES: Record<number, string> = { 3: "1 Dec", 2: "10 Nov", 1: "2 Sep" };
function runnableVersions(r: Runnable, current: number, dates: Record<number, string>): VersionSet {
  const ver = ([n, line]: [number, string]) => ({ v: String(n), date: dates[n] ?? "", line });
  return { own: true, current: ver(r.versions.find(([n]) => n === current)!), earlier: r.versions.filter(([n]) => n !== current).map(ver) };
}

/** Versions, each with See, Compare and Restore. An owner restores at once, because that version was already approved. */
function Versions({ r, current, setCurrent }: { r: Runnable; current: number; setCurrent: (n: number) => void }) {
  const toast = useToast();
  const [, setVV] = useVersionView();
  return (
    <div className="tabp">
      <Section title="Versions" id="versions">
        <Rows>{r.versions.map(([n, what]) => <Row key={n} label={`Version ${n}`} mid={<span className="cmuted">{what}</span>}
          status={n === current ? "Current" : <span className="vrow-a">
            <button type="button" className="clink-q" onClick={() => setVV({ mode: "cmp", v: String(n) })}>Compare</button>
            <button type="button" className="clink-q" onClick={() => setVV({ mode: "old", v: String(n) })}>See</button>
            <Button variant="quiet" size="sm" onClick={() => { setCurrent(n); toast(`Version ${n} is current again. The restore is recorded.`); }}>Restore</Button></span>} />)}</Rows>
        <p className="cmuted csmall">Restoring takes effect at once for an owner, because that version was already approved. It is recorded here.</p>
      </Section>
      <p className="cmuted">Nothing is in progress on this {r.kind}.</p>
    </div>
  );
}

const AgentText = ({ r, more }: { r: Runnable; more: string }) => (
  <div className="csec"><p className="cmuted csmall">{r.agentNote}</p><pre className="cpre">{r.yaml}</pre><p className="cmuted csmall">{more}</p><pre className="cpre">{r.markdown}</pre></div>
);

const Chip = ({ name, k }: { name: string; k: string }) => {
  const toast = useToast();
  const route = assetRoute(name) ?? (name === "Checkout journey" ? "/journeys/checkout" : name === "Principles" ? "/principles" : name === "Components" ? "/components" : name === "Tokens" ? "/foundations" : undefined);
  return <button type="button" className="onode" data-k={k} onClick={() => (route ? go(route) : toast(`${name} has no page yet`))}>{name}</button>;
};

// ---------- One skill ----------

type STab = "use" | "ins" | "ex" | "try" | "rel" | "act";
const WHERE: Record<string, [string, string]> = {
  gloo: ["Open a screen or paste a Figma link, then ask Gloo.", "Review this screen"],
  cc: ["It comes with the Roda connection.", "/roda:review-screen src/checkout/Payment.tsx"],
  slack: ["Mention Gloo with a Figma link. The answer comes in the thread.", "@Gloo review figma.com/design/ginga-checkout?node-id=41-207"],
  mcp: ["Any agent connected to Roda finds it by its description and calls it.", "gloo_skill(\"review-screen\", screen)"],
};

export function SkillPage() {
  const toast = useToast();
  const [tab, setTab] = useState<STab>("use");
  const [agentView, setAgentView] = useAgentView();
  const [current, setCurrent] = useState(4);
  const [where, setWhere] = useState("gloo");
  const r = reviewScreen;
  const link = (label: string, route: string) => <button type="button" className="clink" onClick={() => go(route)}>{label}</button>;
  let body: ReactNode;
  if (agentView && tab === "use") body = <AgentText r={r} more="And the instructions, as text, when it calls the skill." />;
  else if (tab === "use") body = (
    <div className="tabp">
      <Section title="What it does">
        <Rows>
          <Row label="Checks" mid="Principles, component contracts, tokens, and the journey when there is one" />
          <Row label="Gives back" mid="A short list of what to fix, each with the rule and one way to fix it" />
          <Row label="Never" mid="Approves or changes anything. It can ask a person to approve." />
        </Rows>
      </Section>
      <Section title="An example">
        <div className="aiex">
          <p className="aiex-q"><span className="cmuted csmall">Asked</span>Review the Payment screen for web</p>
          <Rows>
            <Row label="Two primary buttons" mid={<span className="cmuted">Breaks “One primary action per view”. Make “Save card” secondary.</span>} status={link("Principle", "/principles/one-primary")} />
            <Row label="A raw color, #1a1a1a" mid={<span className="cmuted">Breaks “Tokens, never raw values”. Use Primary text.</span>} status={link("Principle", "/principles")} />
            <Row label="Total is below the button" mid={<span className="cmuted">The Checkout journey asks for it above. Move the order summary up.</span>} status={link("Journey", "/journeys/checkout")} />
          </Rows>
          <p className="cmuted csmall">14 other checks passed.</p>
        </div>
      </Section>
      <Section title="Where to use it" note="Nothing to install. Gloo serves the skill at each call, so everyone gets the current version.">
        <div className="aiwhere">
          <Segmented label="Where" value={where} options={[{ value: "gloo", label: "In Gloo" }, { value: "cc", label: "Claude Code" }, { value: "slack", label: "Slack" }, { value: "mcp", label: "Any agent" }]} onChange={setWhere} />
          <p className="cmuted">{WHERE[where][0]}</p>
          <pre className="cpre">{WHERE[where][1]}</pre>
        </div>
      </Section>
      <Section title="What it reads">
        <div className="jchips"><Chip name="Principles" k="plain" /><Chip name="Components" k="comp" /><Chip name="Tokens" k="tok" /><Chip name="Checkout journey" k="pat" /><Chip name="Accessibility checklist" k="plain" /></div>
      </Section>
    </div>
  );
  else if (tab === "ins") body = <Steps r={r} />;
  else if (tab === "ex") body = <Examples r={r} />;
  else if (tab === "try") body = <TryIt r={r} current={current} />;
  else if (tab === "rel") {
    const rel = skillRel();
    const n = (side: typeof rel.uses) => side.reduce((k, g) => k + g.nodes.length, 0);
    body = <RelationsTab name="Review a screen" rel={rel} about="Review a screen" maxH={760} center={<span className="jhub" aria-hidden><Icon name="spark" /></span>}
      numbers={[[n(rel.uses), "things it reads"], [n(rel.usedBy), "agents that call it"], [rel.principles.length + rel.decisions.length, "rules and decisions behind it"]]} card={(x) => x.rows ?? []} />;
  }
  else body = <Versions r={r} current={current} setCurrent={setCurrent} />;
  return (
    <ObjectPage versions={runnableVersions(r, current, SKILL_DATES)} ownHistory back={["AI assets", "/ai-assets"]} title="Review a screen" purpose="Checks a design or code against Roda principles and contracts." meta={`A skill, version ${current}. Looked after by DesignOps.`}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("A change to a skill is a proposal. It runs the six examples first.")}
      tabs={[{ value: "use", label: "Use" }, { value: "ins", label: "Instructions" }, { value: "ex", label: "Examples" }, { value: "try", label: "Try it" }, { value: "rel", label: "Relationships" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

// ---------- One agent ----------

type ATab = "about" | "ins" | "ex" | "try" | "act";

export function AgentPage() {
  const toast = useToast();
  const { viewer } = useReview();
  const [tab, setTab] = useState<ATab>("about");
  const [agentView, setAgentView] = useAgentView();
  const [current, setCurrent] = useState(3);
  const r = rodaGuide;
  let body: ReactNode;
  if (agentView && tab === "about") body = <AgentText r={r} more="The text the agent itself is given." />;
  else if (tab === "about") body = (
    <div className="tabp">
      <Section title="What it does">
        <Rows>
          <Row label="Answers" mid="Questions about components, tokens, principles, journeys and the brand" />
          <Row label="Checks" mid="A screen or a prototype against Roda, and says what to fix" />
          <Row label="Proposes" mid="A change to Roda, when you ask for one. A person approves it." />
          <Row label="Never" mid="Approves. It can ask a person to approve." />
        </Rows>
      </Section>
      <Section title="Equipped with">
        <Rows>
          <Row label="Skills" mid={<span className="jchips"><Chip name="Write in Ginga's voice" k="plain" /><Chip name="Review a screen" k="plain" /></span>} />
          <Row label="Sub-agents" mid={<span className="jchips"><Chip name="Code reader" k="plain" /></span>} />
          <Row label="Knowledge" mid={<span className="jchips"><Chip name="UX writing guide" k="plain" /><Chip name="Accessibility checklist" k="plain" /></span>} />
        </Rows>
        <p className="cmuted csmall">These come from AI assets. A change to one of them reaches every agent that has it.</p>
      </Section>
      <Section title="Where it works">
        <Rows>
          <Row label="Figma" mid={<span className="cmuted">In the Gloo plugin, on the frame you select</span>} />
          <Row label="Claude" mid={<span className="cmuted">Through the Roda connection, as “Roda guide”</span>} />
          <Row label="Code editor" mid={<span className="cmuted">In Claude Code, Cursor and others, through the same connection</span>} />
          <Row label="Slack" mid={<span className="cmuted">Mention it in #design-system, or write to it directly</span>} />
          <Row label="Gloo" mid={<span className="cmuted">It is who answers “Ask Gloo” on any page of Roda</span>} />
        </Rows>
        <p className="cmuted csmall">What you ask it there stays with you. A session shows in Gloo only when it becomes a proposal, or when you share it.</p>
      </Section>
      <Section title="Connect"><ConnectIt keyShown={false} owner={viewer === "leandro"} /></Section>
    </div>
  );
  else if (tab === "ins") body = <Steps r={r} />;
  else if (tab === "ex") body = <Examples r={r} />;
  else if (tab === "try") body = <TryIt r={r} current={current} />;
  else body = <Versions r={r} current={current} setCurrent={setCurrent} />;
  return (
    <ObjectPage versions={runnableVersions(r, current, AGENT_DATES)} ownHistory back={["Team", "/team"]} title={<><span className="aimark" aria-hidden><Icon name="agent" size={18} /></span>Roda guide</>}
      purpose="Helps people use Roda where they work: in Figma, in Claude and in the code editor." meta={`An agent, version ${current}. Looked after by DesignOps.`}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("A change to an agent is a proposal. It runs the six examples first.")}
      tabs={[{ value: "about", label: "About" }, { value: "ins", label: "Instructions" }, { value: "ex", label: "Examples" }, { value: "try", label: "Try it" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

// ---------- One knowledge source ----------

type KTab = "sum" | "con" | "try" | "rel" | "act";

/** A knowledge page is a summary. The documents stay in Notion; each section links its original. */
export function KnowledgePage() {
  const toast = useToast();
  const k = research;
  const [tab, setTab] = useState<KTab>("sum");
  const [agentView, setAgentView] = useAgentView();
  const [synced, setSynced] = useState(false);
  const [current, setCurrent] = useState(k.versions[0].key);
  const [more, setMore] = useState(false);
  const original = () => toast("Opens the original in Notion");
  const sectionPage = () => toast("The page of one section is not designed yet");
  const link = (label: string, on: () => void) => <button type="button" className="clink" onClick={on}>{label}</button>;
  let body: ReactNode;
  if (agentView && tab === "sum") body = <div className="csec"><p className="cmuted csmall">How Gloo describes this source, and below it the summary every agent is given.</p><pre className="cpre">{k.yaml}</pre><pre className="cpre">{k.markdown}</pre></div>;
  else if (tab === "sum") body = (
    <div className="tabp">
      <Section title="What it says" note="This summary is what every agent gets first. It reads a section only when the task needs it.">
        <Rows>{k.says.map(([l, m]) => <Row key={l} label={l} mid={m} status={link("Section", sectionPage)} />)}</Rows>
      </Section>
      <Section title="When to use it">
        <Rows>{k.when.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows>
      </Section>
      <Section title="Where it comes from">
        <Rows>
          <Row label="Source" mid="Notion, “Research / Customer study 2026”, 14 documents" status={link("Open the original", original)} />
          <Row label="Synced" mid={synced ? "Just now. Nothing had changed in Notion." : "2 days ago. Nothing has changed in Notion since."}
            status={<Button variant="quiet" size="sm" onClick={() => setSynced(true)}>Sync now</Button>} />
          <Row label="Based on" mid="42 interviews, from March to May 2026" />
          <Row label="Review by" mid="May 2027. After that, agents say it may be out of date." />
          <Row label="Private details" mid="Names and contact details are removed before anyone reads it here" />
        </Rows>
      </Section>
    </div>
  );
  else if (tab === "con") body = (
    <div className="tabp">
      <Section title={`${k.sections.length} sections`} note="One section for each document in the source. Each has a short version written for Gloo and a link to the original.">
        <Rows>{k.sections.slice(0, more ? undefined : k.shown).map((s) => <Row key={s.key} label={s.name} mid={<span className="cmuted">{s.line}</span>} status={link("Original", original)} />)}</Rows>
        {!more && <div><Button variant="quiet" size="sm" onClick={() => setMore(true)}>{k.sections.length - k.shown} more</Button></div>}
      </Section>
    </div>
  );
  else if (tab === "try") body = (
    <div className="tabp">
      <KBench title="Ask it a question" note="See what an agent gets back from this source, and from which section." label="A question to try" b={k.benches.knows} onFrom={sectionPage} />
      <KBench title="Ask something it does not know" label="A question it cannot answer" b={k.benches.unknown} onFrom={() => go("/business")} />
      <p className="cmuted csmall">This is a test bench. Nothing you try here is saved, sent or proposed.</p>
    </div>
  );
  else if (tab === "rel") {
    const rel = knowledgeRel();
    const n = (side: typeof rel.uses) => side.reduce((k, g) => k + g.nodes.length, 0);
    body = <RelationsTab name={k.name} rel={rel} maxH={760} center={<span className="jhub" aria-hidden><Icon name="doc" /></span>}
      numbers={[[n(rel.uses), "documents it summarises"], [n(rel.usedBy), "agents, skills, journeys and decisions that use it"]]} card={(x) => x.rows ?? []} />;
  }
  else body = (
    <div className="tabp">
      <Section title="Versions">
        <Rows>{k.versions.map((v) => <Row key={v.key} label={v.label} mid={<span className="cmuted">{v.by}</span>}
          status={v.key === current ? "Current" : <Button variant="quiet" size="sm" onClick={() => { setCurrent(v.key); toast(`The version ${v.label[0].toLowerCase()}${v.label.slice(1)} is current again. The restore is recorded.`); }}>Restore</Button>} />)}</Rows>
        <p className="cmuted csmall">A sync brings in what changed in Notion at once, with no proposal, because a person already changed the document there. Each sync is recorded here, and an owner can restore the one before.</p>
      </Section>
      <p className="cmuted">Nothing is in progress on this source.</p>
    </div>
  );
  return (
    <ObjectPage versions={null} back={["AI assets", "/ai-assets"]} title={k.name} purpose={k.purpose}
      meta={`Knowledge. Looked after by ${k.owner}. ${synced ? "Synced just now." : "Synced 2 days ago."}`}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("A change to the summary is a proposal. The documents change in Notion.")}
      tabs={[{ value: "sum", label: "Summary" }, { value: "con", label: "Contents" }, { value: "try", label: "Try it" }, { value: "rel", label: "Relationships" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

/** One question against the source, with a fixed answer, the section it came from, and how much it read. */
function KBench({ title, note, label, b, onFrom }: { title: string; note?: string; label: string; b: { input: string; answer: string; from: string; read: string }; onFrom: () => void }) {
  const [input, setInput] = useState(b.input);
  const [ran, setRan] = useState(false);
  return (
    <Section title={title} note={note}>
      <form className="btry" onSubmit={(e) => { e.preventDefault(); setRan(true); }}>
        <input type="text" value={input} onChange={(e) => { setInput(e.target.value); setRan(false); }} aria-label={label} />
        <Button type="submit">Run</Button>
      </form>
      {ran && <div className="bout" role="status"><p>{b.answer}</p><p className="airef"><button type="button" className="clink" onClick={onFrom}>{b.from}</button><span className="cmuted csmall">{b.read}</span></p></div>}
    </Section>
  );
}
