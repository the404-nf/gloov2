import { useState, type ReactNode } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { Row, Rows, Section } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { andList, first, person } from "../data/people.ts";
import type { Member, Role } from "../data/system.ts";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import { useReview } from "../review/useReview.ts";
import { ChangeRoleDialog, LeaveDialog } from "./TeamJobs.tsx";
import { useTeam } from "./useTeam.ts";
import "./ai.css";

/** The routes a chip of what a person looks after opens. */
const LOOKS: Record<string, string> = { Button: "/components/button", Menu: "/components/menu", Principles: "/principles", Color: "/foundations/color", "Ginga Joga theme": "/themes", "Checkout patterns": "/patterns" };

/** One person in Team: what they look after, and what they may do. Never what waits on them, for anyone. */
export function PersonPage({ m: seed }: { m: Member }) {
  const toast = useToast();
  const { viewer } = useReview();
  const { t, team } = useTeam();
  const m = team.find((x) => x.name === seed.name) ?? seed;
  const [job, setJob] = useState<"role" | "leave" | null>(null);
  const p = person(m);
  const became = t.record.filter((r) => r.line.startsWith(`Changed ${m.name} to `)).reverse().map((r): [string, string, string] => [`Became ${r.line.split(" to ").pop()}`, "By Leandro Gravallos", "Today"]);
  const n = first(p.name);
  const own = (viewer === "ana" && p.name === "Ana Lima") || (viewer === "leandro" && !!p.you);
  const owner = viewer === "leandro";
  const [tab, setTab] = useState<"about" | "act">("about");
  const [agentView, setAgentView] = useAgentView();
  const chip = (x: string) => <button key={x} type="button" className="onode" data-k={p.area === "Components" ? "comp" : "plain"} onClick={() => (LOOKS[x] ? go(LOOKS[x]) : toast(`${x} has no page yet`))}>{x}</button>;
  const approves = p.role === "Owner" || p.role === "Maintainer";
  const tools = p.tools.split(", ");
  let body: ReactNode;
  if (agentView && tab === "about") body = <div className="csec"><p className="cmuted csmall">What an agent can read about this person. It is enough to send a proposal to the right reviewer, and nothing else.</p><pre className="cpre">{p.yaml}</pre></div>;
  else if (tab === "about") body = (
    <div className="tabp">
      {own && <Section title="Only you see this">
        <Rows>
          <Row label="Your drafts" mid={<span className="cmuted">{p.name === "Ana Lima" ? "2 drafts, not proposed yet" : "1 draft, not proposed yet"}</span>} status={<button type="button" className="clink" onClick={() => go("/proposals")}>Open</button>} />
          <Row label="Your AI tools" mid={<span className="cmuted">{andList(tools)} {tools.length > 1 ? "are" : "is"} connected</span>} status={<button type="button" className="clink" onClick={() => go("/integrations")}>Integrations</button>} />
        </Rows>
      </Section>}
      <Section title="Looks after" note={approves && p.looksAfter.length ? `A proposal that touches one of these goes to ${n} for review.` : undefined}>
        {p.looksAfter.length
          ? <Rows><Row label={p.area} mid={<span className="jchips">{p.looksAfter.map(chip)}</span>} /></Rows>
          : <p className="cmuted">Nothing yet. A Reader uses Roda and asks questions.</p>}
      </Section>
      <Section title={`What ${p.role === "Owner" ? "an" : "a"} ${p.role} may do`}>
        <Rows>{mayFor(p.role, n).map(([l, x]) => <Row key={l} label={l} mid={x} />)}</Rows>
      </Section>
      <Section title="Works with">
        <Rows>
          <Row label="AI tools" mid={andList(tools)} />
          <Row label="Agents" mid={<span className="cmuted">Anyone on the team can work with the agents in Team</span>} />
        </Rows>
      </Section>
    </div>
  );
  else body = (
    <div className="tabp">
      <Section title={`What ${n} did in Roda`} note="Only what is on the record: proposals, reviews, decisions and releases.">
        <Rows>{[...became, ...p.activity].map(([what, obj, when]) => <Row key={what + obj} label={what} mid={obj} status={when} />)}</Rows>
      </Section>
    </div>
  );
  return (
    <ObjectPage versions={null} back={["Team", "/team"]} title={<><span className="pmark" aria-hidden>{p.initials}</span>{p.name}</>}
      purpose={p.head} meta={p.job} agentView={agentView} setAgentView={setAgentView} onPropose={() => {}}
      action={owner && !own ? <span className="tjbtns">
        <Button variant="quiet" size="sm" onClick={() => setJob("leave")}>Remove from Roda</Button>
        <Button size="sm" onClick={() => setJob("role")}>Change role</Button>
        {job === "role" && <ChangeRoleDialog m={m} open onClose={() => setJob(null)} />}
        {job === "leave" && <LeaveDialog m={m} open onClose={() => setJob(null)} />}
      </span> : <></>}
      tabs={[{ value: "about", label: "About" }, { value: "act", label: "Activity" }]} tab={tab} setTab={setTab}>{body}</ObjectPage>
  );
}

const mayFor = (r: Role, n: string): [string, string][] => r === "Owner"
  ? [["Approve", "Anything in Roda"], ["Propose", "A change to anything in Roda"], ["Also", "Release, and change roles"]]
  : r === "Maintainer" ? [["Approve", `Proposals on what ${n} looks after`], ["Propose", "A change to anything in Roda"], ["Not", "Release, or change roles. Owners do that."]]
  : r === "Contributor" ? [["Propose", "A change to anything in Roda"], ["Not", "Approve, release, or change roles"]]
  : [["Ask", "Questions about Roda, here and where they work"], ["Not", "Propose, approve or release"]];
