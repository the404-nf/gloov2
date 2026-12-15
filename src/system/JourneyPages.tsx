import { useEffect, useState } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { Ask, DotNote, Empty, Fold, Folds, Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { useToast } from "../components/Toast.tsx";
import { alwaysSent, alwaysWords, businessAgent, categories, checkout, entries, findJourneys, journeyRel, journeys, usedRoute } from "../data/journeys.ts";
import type { Journey } from "../data/journeys.ts";
import { rodaPatterns } from "../data/roda.ts";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { RelationsTab } from "./ObjectTabs.tsx";
import "./journeys.css";

type JTab = "flow" | "guide" | "rel" | "act";

/** A small gray wireframe of one step, drawn from its patterns. */
const Wire = ({ shape }: { shape: string[] }) => <span className="jwf">{shape.map((c, i) => <i key={i} className={"j-" + c} />)}</span>;

/** Other paths: arcs over the steps they skip, and a loop on the one that refuses. Coordinates match the strip's step grid. */
function Paths() {
  return (
    <svg className="jpaths" width="750" height="352" viewBox="0 0 750 352" role="img"
      aria-label="Other paths: signed in with one saved address goes from Cart to Delivery. Only one delivery option goes from Address to Payment. Payment refused stays on Payment.">
      <path d="M67 62C67 22 375 22 375 62" /><path d="M371 57l4 5 4-5" /><text x="221" y="20">Signed in, one saved address</text>
      <path d="M515 62C503 30 555 30 543 62" /><path d="M538 56l5 6 2-7" /><text x="529" y="20">Refused, stays here</text>
      <path d="M221 298C221 338 529 338 529 298" /><path d="M525 303l4-5 4 5" /><text x="375" y="346">Only one delivery option</text>
    </svg>
  );
}

/** The journeys list: one plain list, each row with a small strip of its steps. Search matches step names too. */
export function JourneysPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const found = findJourneys(q);
  const propose = () => toast("Proposing a journey is not built yet");
  return (
    <Page>
      <PageHead title="Journeys" meta={`${journeys.length} journeys in Roda.`} actions={<Button variant="primary" onClick={propose}>Propose a journey</Button>} />
      <label className="cfind jfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search journeys or steps" aria-label="Search journeys or steps" autoComplete="off" /></label>
      {found.length > 0 ? (
        <div className="jlist">{found.map((j) => (
          <button key={j.id} type="button" className="jlrow" onClick={() => (j.route ? go(j.route) : toast(`The ${j.name} journey has no page yet. Checkout does.`))}>
            <span className="jmini" role="img" aria-label={j.steps.map(([n]) => n).join(", ")}>{j.steps.map(([n, sh]) => <span key={n} className="jmw">{sh.map((c, i) => <i key={i} className={"j-" + c} />)}</span>)}</span>
            <span className="prin-t"><b>{j.name}</b><small>{j.line}</small></span>
            <span className="crow-s">{j.note ? <DotNote text={j.note[0]} tone={j.note[1]} /> : `${j.steps.length} steps`}</span>
          </button>
        ))}</div>
      ) : (
        <div className="cempty">
          <p><b>No journey matches.</b> <span className="cmuted">It may not be written yet.</span></p>
          <div className="cempty-a"><Button size="sm" onClick={propose}>Propose a journey</Button><Button variant="quiet" size="sm" leadingIcon={<Icon name="spark" />} onClick={() => toast("Ask Gloo opens with your search")}>Ask Gloo what to use</Button></div>
        </div>
      )}
      {found.length > 0 && <Folds><Fold summary="Need a journey that is not here?">
        <Rows>
          <Row label="Start from Figma" mid={<span className="cmuted">Pick the screens of a flow and Gloo drafts the steps</span>} status={<Button variant="quiet" size="sm" onClick={() => toast("Not built yet")}>Choose screens</Button>} />
          <Row label="Start from patterns" mid={<span className="cmuted">Put patterns in order and say what each step must have.</span>} status={<Button variant="quiet" size="sm" onClick={() => toast("Not built yet")}>Start</Button>} />
        </Rows>
        <p className="cmuted csmall">Either way it arrives as a proposal, and a person approves it. It says “Not in production yet” until someone who looks after it marks it as live.</p>
      </Fold></Folds>}
    </Page>
  );
}

/** Journey: how does this journey go, and what must each step have? */
export function JourneyPage({ j = checkout }: { j?: Journey }) {
  const toast = useToast();
  const [tab, setTab] = useState<JTab>("flow");
  const [agentView, setAgentView] = useAgentView();
  const [sel, setSel] = useState(j.start);
  const [paths, setPaths] = useState(false);
  const s = j.steps[sel];
  // A journey in production stays silent. One that is not shows one quiet line, and someone who looks after it can mark it live.
  const [live, setLive] = useState(j.inProduction);
  const agentText = live ? j.agent : j.agent.replace("type: journey\n", "type: journey\nin_production: false   # designed, not live yet. Build from it, and say it is not live.\n");

  let body;
  if (agentView && tab === "flow") body = <div className="csec"><p className="cmuted csmall">What an agent reads when asked to build or check a journey. The same source, with nothing left out.</p><pre className="cpre">{agentText}</pre></div>;
  else if (tab === "flow") body = (
    <div className="tabp">
      <div className="jflow">
        <div className="jsteps" data-paths={paths || undefined}>
          {j.steps.map((x, i) => (
            <button key={x.name} type="button" className="jstep" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <Wire shape={x.shape} /><span className="jsn"><small>{i + 1}</small>{x.name}</span>
            </button>
          ))}
          {j.paths && paths && <Paths />}
        </div>
        <div className="jrow">
          {j.paths && <Button variant="quiet" size="sm" aria-pressed={paths} onClick={() => setPaths(!paths)}>{paths ? "Hide other paths" : "Show other paths"}</Button>}
          <p className="cmuted csmall">Gloo draws each step from its patterns. <button type="button" className="clink" onClick={() => toast(`Opens the ${j.title} file in Figma`)}>Open the real screens in Figma</button></p>
        </div>
      </div>

      <div className="jdet">
        <div className="jdet-h"><h3 className="csec-h">{sel + 1}. {s.name}</h3><p className="cmuted">{s.for}</p></div>
        <div><h4 className="jh4">Must have</h4><Rows>{s.must.map(([l, m]) => <Row key={l} label={l} mid={<span className="cmuted">{m}</span>} />)}</Rows></div>
        <div className="jdet2">
          <div><h4 className="jh4">Built with</h4><div className="jchips">{s.patterns.map((p) => <button key={p} type="button" className="onode" data-k="pat" onClick={() => { const r = rodaPatterns.find((x) => x.name === p)?.route; if (r) go(r); else toast(`Opens the ${p} pattern`); }}>{p}</button>)}</div></div>
          <div><h4 className="jh4">When it does not go as planned</h4><Rows>{s.states.map(([l, m]) => <Row key={l} label={l} mid={<span className="cmuted">{m}</span>} />)}</Rows></div>
        </div>
      </div>

      <Section title="Always, in every step">
        <Rows>{j.always.map(([l, m, link, route]) => <Row key={l} label={l} mid={<span className="cmuted">{m}</span>}
          status={link && <button type="button" className="clink" onClick={() => (route ? go(route) : toast("Opens the decision Going back keeps what was typed"))}>{link}</button>} />)}</Rows>
      </Section>
      <Section title="What it is for">
        <Rows>
          <Row label="Goal" mid={j.goal} />
          {j.metric ? <Row label="Watched by" mid={j.watched} status="Business context" onClick={() => go(`/business/${j.metric}`)} /> : <Row label="Watched by" mid={j.watched} />}
        </Rows>
      </Section>
    </div>
  );
  else if (tab === "guide") body = (
    <Empty title="No guidelines yet" why="Say when to use this journey and when not, with examples. People read it here, and agents get it every time they build a journey."
      write="Write guidelines" onWrite={() => toast("Opens the guidelines editor")} onAsk={() => toast("Gloo is drafting them. The draft comes to you as a proposal.")}
      note="Gloo drafts from the steps and the patterns. The draft comes to you as a proposal." />
  );
  else if (tab === "rel") {
    const rel = journeyRel(j);
    const n = (side: typeof rel.uses) => side.reduce((k, g) => k + g.nodes.length, 0);
    body = <RelationsTab name={j.title} rel={rel} about={j.title} maxH={760}
      center={<span className="jhub" aria-hidden>{j.steps.map((x) => <i key={x.name} />)}</span>}
      numbers={[[n(rel.uses), "patterns and components it uses"], [n(rel.usedBy), "products that follow it"], [rel.principles.length + rel.decisions.length, "rules and decisions behind it"]]}
      card={(x) => x.rows ?? []} />;
  }
  else body = (
    <div className="tabp">
      <p className="cmuted">Nothing is in progress on this journey.</p>
      <Folds><Fold summary={`History, ${j.history.length} ${j.history.length === 1 ? "event" : "events"}`}>
        <Rows>{j.history.map(([d, m]) => <Row key={d + m} label={d} mid={m} />)}</Rows>
      </Fold></Folds>
    </div>
  );

  return (
    <ObjectPage back={["Journeys", "/journeys"]} title={j.title}
      ask={!live && <p className="jlive">Not in production yet.<Button variant="quiet" size="sm" onClick={() => { setLive(true); toast("Marked as in production"); }}>Mark as in production</Button></p>} purpose={j.purpose} meta={j.meta}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Journey editing comes later in the prototype")}
      tabs={[{ value: "flow", label: "Flow" }, { value: "guide", label: "Guidelines" }, { value: "rel", label: "Relationships" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}

type BTab = "ctx" | "src" | "act";

/** Business context: what Gloo and agents know about the business before anyone asks. A read-only placeholder for the idea. */
export function BusinessContextPage({ entry }: { entry?: string }) {
  const toast = useToast();
  const [tab, setTab] = useState<BTab>("ctx");
  const [agentView, setAgentView] = useAgentView();
  const [open, setOpen] = useState<string | undefined>(entry && entries[entry] ? entry : undefined);
  const soon = () => toast("Not built yet");
  // Arriving from a link to one entry: it is open, and in view.
  useEffect(() => { if (entry) document.querySelector(".crow[aria-expanded=true]")?.scrollIntoView({ block: "center" }); }, [entry]);

  const row = (k: string) => {
    const e = entries[k];
    return [
      <Row key={k} label={e.name} mid={e.line} status={k === "competitors" ? "Review due" : e.src} tone={k === "competitors" ? "you" : undefined}
        expanded={open === k} onClick={() => setOpen(open === k ? undefined : k)} />,
      open === k && (
        <div key={k + ":d"} className="bdet">
          <p>{e.long}</p>
          <dl className="bkv">
            <dt>Source</dt><dd>{e.source}</dd>
            <dt>Looked after by</dt><dd>{e.own}</dd>
            <dt>Review by</dt><dd>{e.rev}</dd>
            <dt>Who can read it</dt><dd>{e.who}</dd>
            {e.used.length > 0 && <><dt>Used by</dt><dd>{e.used.map((u, i) => <span key={u}>{i > 0 && ", "}<button type="button" className="clink" onClick={() => (usedRoute[u] ? go(usedRoute[u]) : toast(`Opens ${u}`))}>{u}</button></span>)}</dd></>}
          </dl>
          <div><Button variant="quiet" size="sm" onClick={soon}>Edit</Button></div>
        </div>
      ),
    ];
  };

  let body;
  if (agentView && tab === "ctx") body = <div className="csec"><p className="cmuted csmall">What an agent gets. The first block comes with every request. The index costs one line per entry, and the agent fetches an entry by its id.</p><pre className="cpre">{businessAgent}</pre></div>;
  else if (tab === "ctx") body = (
    <div className="tabp">
      <Ask action={<Button size="sm" onClick={soon}>Review</Button>}>The sheet changed Free shipping from R$ 199 to R$ 249. <span>Agents use R$ 199 until someone accepts.</span></Ask>
      <Section title={<span className="bhead">Always sent<small>{alwaysWords()} of 120 words</small></span>} note="Goes with every request to Gloo or to an agent. Keep it short.">
        <Rows>{alwaysSent.flatMap(row)}</Rows>
      </Section>
      <div className="bwhen">
        <h2 className="bh2">Sent when it matters</h2>
        <p className="cmuted">An agent sees one line of each and asks for the rest when the task needs it.</p>
      </div>
      {categories.map(([c, ks]) => <Section key={c} title={c}><Rows>{ks.flatMap(row)}</Rows></Section>)}
      <div><Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} onClick={soon}>Add a category</Button></div>
    </div>
  );
  else if (tab === "src") body = (
    <div className="tabp">
      <Section title={<span className="bhead">Where it comes from<Button size="sm" onClick={soon}>Connect a source</Button></span>}>
        <Rows>
          <Row label="Amazon QuickSight" mid={<span className="cmuted">3 numbers from the “Funnel” dashboard, read every night</span>} status="Read last night" />
          <Row label="Google Sheets" mid={<span className="cmuted">2 rules from “Commercial rules 2026”, a change arrives as a proposal</span>} status="1 change to review" tone="you" />
          <Row label="Written here" mid={<span className="cmuted">7 entries, by Marina Costa and Davi Rocha</span>} />
        </Rows>
      </Section>
    </div>
  );
  else body = (
    <div className="tabp">
      <p className="cmuted">One change is waiting: Free shipping, from the sheet.</p>
      <Folds><Fold summary="History, 2 events">
        <Rows>{[["5 Dec", "Checkout completion read from QuickSight"], ["14 Nov", "Competitors written by Marina Costa"]].map(([d, m]) => <Row key={d} label={d} mid={m} />)}</Rows>
      </Fold></Folds>
    </div>
  );

  return (
    <ObjectPage versions={null} title="Business context" purpose="What Gloo and agents know about the business before anyone asks." meta="For all of Ginga. Looked after by Marina Costa."
      agentView={agentView} setAgentView={setAgentView} onPropose={soon} action={<Button variant="primary" leadingIcon={<Icon name="plus" />} onClick={soon}>Add an entry</Button>}
      tabs={[{ value: "ctx", label: "Context" }, { value: "src", label: "Sources" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}
