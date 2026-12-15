// People, agents and roles (handoff 12): invite people, add an agent, make one in Gloo, change a role, remove a person.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { first } from "../data/people.ts";
import type { Member, Role } from "../data/system.ts";
import {
  applyLeave, applyRole, AREAS, CONNECT, isEmail, leaveRows, MCP_ADDRESS, ownerLine, ROLE_LINE, roleChange, ROLES, sendLabel, splitEmails,
  suggestName, teamFor, type Area, type Leave, type Reach,
} from "../data/team.ts";
import { go } from "../lib/router.ts";
import { askGloo } from "../shell/AskPanel.tsx";
import { nowTime, useTeam } from "./useTeam.ts";
import "./making.css";
import "./team.css";

/** A native select with no visible label: the section heading or the row names it. */
export function Pick<T extends string>({ label, value, options, onChange, size }: { label: string; value: T; options: readonly T[] | { value: T; label: string }[]; onChange: (v: T) => void; size?: "sm" }) {
  const opts = (options as (T | { value: T; label: string })[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <span className="g-select tjsel" data-size={size}>
      <select value={value} aria-label={label} onChange={(e) => onChange(e.target.value as T)}>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    </span>
  );
}
const Foot = ({ note, children }: { note: string; children: ReactNode }) => <div className="mkbot"><span className="cmuted csmall">{note}</span><span className="tjbtns">{children}</span></div>;

// ---------- 1. Invite people ----------

const DEMO_EMAILS = ["bia.costa@ginga.example", "tom.nunes@ginga.example"];
const PARTS: Record<Area, Reach> = { Foundations: "reads", Components: "role", Patterns: "role", Brand: "reads", "AI assets": "reads" };

export function InvitePage({ org }: { org?: boolean }) {
  const toast = useToast();
  const { update } = useTeam();
  const [emails, setEmails] = useState<string[]>(DEMO_EMAILS);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<Role>("Contributor");
  const [scope, setScope] = useState<"all" | "parts">("all");
  const [parts, setParts] = useState(PARTS);
  const [di, setDi] = useState<"Roda" | "Backstage">("Roda");
  const add = (xs: string[]) => setEmails((e) => [...e, ...xs.filter((x) => !e.includes(x))]);
  const type = (v: string) => { const { chips, rest } = splitEmails(v); if (chips.length) add(chips); setDraft(rest); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && isEmail(draft)) { e.preventDefault(); add([draft.trim().toLowerCase()]); setDraft(""); }
    if (e.key === "Backspace" && !draft && emails.length) setEmails((x) => x.slice(0, -1));
  };
  const send = () => {
    const comps = parts.Components === "role" ? ["Input", "Select"] : undefined;
    update((t) => ({ ...t, invites: [...t.invites.filter((i) => !(emails.includes(i.email) && (i.di ?? "Roda") === (org ? di : "Roda"))), ...emails.map((email) => ({ email, role, ...(org ? { di } : {}), ...(scope === "parts" ? { parts, comps } : {}) }))] }));
    toast(emails.length === 1 ? `Invite sent to ${emails[0]}` : `${emails.length} invites sent`);
    go(org ? "/org/people" : "/team");
  };
  return (
    <Page narrow>
      <PageHead back={org ? ["People", "/org/people"] : ["Team", "/team"]} title="Invite people" />
      <Section title="Who?">
        <div className="tjem" onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement | null)?.focus()}>
          {emails.map((m) => <span key={m} className="tjchip">{m}<button type="button" aria-label={`Remove ${m}`} onClick={() => setEmails((x) => x.filter((y) => y !== m))}>×</button></span>)}
          <input type="email" value={draft} placeholder="Add an email" aria-label="Add an email" onChange={(e) => type(e.target.value)} onKeyDown={key}
            onBlur={() => { if (isEmail(draft)) { add([draft.trim().toLowerCase()]); setDraft(""); } }} />
        </div>
        <p className="cmuted csmall">Several at once, separated by a comma. They all get the same role.</p>
      </Section>
      <Section title="Role">
        <div><Pick label="Role" value={role} options={ROLES} onChange={setRole} /></div>
        <p className="cmuted csmall">{ROLE_LINE[role]}</p>
      </Section>
      <Section title="In">
        {org && <div><Pick label="Design infrastructure" value={di} options={["Roda", "Backstage"] as const} onChange={setDi} /></div>}
        <div><Segmented label="In" value={scope} options={[{ value: "all", label: `All of ${di}` }, { value: "parts", label: "Chosen parts" }]} onChange={setScope} /></div>
        {scope === "parts" && <Rows>{AREAS.map((a) => (
          <Row key={a} label={a}
            mid={a === "Components" && parts.Components === "role" ? <span className="jchips"><span className="onode" data-k="comp">Input</span><span className="onode" data-k="comp">Select</span><button type="button" className="clink" onClick={() => toast("Choosing single components is not designed yet")}>Choose</button></span> : undefined}
            status={<Pick size="sm" label={a} value={parts[a]} options={[{ value: "reads", label: "Reads" }, { value: "role", label: "As the role" }]} onChange={(v) => setParts((p) => ({ ...p, [a]: v }))} />} />
        ))}</Rows>}
        <p className="cmuted csmall">{scope === "parts" ? "Each area is read only, or gets the role. Components can be narrowed to single ones." : "The role applies to everything. Most invites stop here."}</p>
      </Section>
      <Foot note="Each person gets an email. Nothing changes in Roda until they accept.">
        <Button variant="primary" disabled={!emails.length} onClick={send}>{sendLabel(emails.length)}</Button>
      </Foot>
    </Page>
  );
}

// ---------- 3. Add an agent ----------

/** Name and team, as two rows. Gloo suggests the name until it is renamed. */
function NameRows({ name, onRename, team }: { name: string; onRename: (n: string) => void; team: string }) {
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  return (
    <Rows>
      <Row label="Name" mid={edit ? <input className="mkin tjname" value={name} aria-label="Name" autoFocus onChange={(e) => onRename(e.target.value)} onBlur={() => setEdit(false)} onKeyDown={(e) => e.key === "Enter" && setEdit(false)} /> : name}
        status={!edit && <button type="button" className="clink" onClick={() => setEdit(true)}>Rename</button>} />
      <Row label="Looked after by" mid={team} status={<button type="button" className="clink" onClick={() => toast("Choosing a team is not designed yet")}>Change</button>} />
    </Rows>
  );
}

/** How to connect an agent, per tool. On a new agent the key shows once; on an agent's page it stays hidden. */
export function ConnectIt({ keyShown, owner }: { keyShown: boolean; owner?: boolean }) {
  const toast = useToast();
  const [tool, setTool] = useState<keyof typeof CONNECT>("claude");
  const key = keyShown ? "gloo_agent_••••••••••••7f2c" : "hidden. It was shown once, when the agent was added.";
  const text = `${MCP_ADDRESS}\nkey: ${key}`;
  const [copied, setCopied] = useState(false);
  return (
    <>
      <div><Segmented label="Tool" value={tool} options={(Object.keys(CONNECT) as (keyof typeof CONNECT)[]).map((k) => ({ value: k, label: CONNECT[k][0] }))} onChange={setTool} /></div>
      <ol className="tjsteps">{CONNECT[tool][1].map((s) => <li key={s}>{s}</li>)}</ol>
      <pre className="cpre">{text}</pre>
      <div className="tjbtns">
        <Button variant="quiet" size="sm" onClick={() => { navigator.clipboard?.writeText(keyShown ? text : MCP_ADDRESS).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>{copied ? "Copied" : keyShown ? "Copy" : "Copy address"}</Button>
        {!keyShown && owner && <Button variant="quiet" size="sm" onClick={() => toast("A new key would show here once. The old one stops working.")}>Make a new key</Button>}
      </div>
      <p className="cmuted csmall">{keyShown
        ? "The key is shown now only. The steps stay on the agent's page under “Connect”, where an Owner can make a new key. A new key stops the old one."
        : "An Owner can make a new key. A new key stops the old one."}</p>
    </>
  );
}

const MAY: [string, string][] = [["Read", "Everything in Roda"], ["Propose", "A change to anything. A person reviews it."], ["Never", "Approve, release, or change roles"]];

export function AddAgentPage() {
  const { update } = useTeam();
  const [where, setWhere] = useState<"exists" | null>(null);
  const [sentence, setSentence] = useState("Builds the screens of the Account area");
  const [renamed, setRenamed] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const name = renamed ?? suggestName(sentence);
  const team = teamFor(name);
  const add = () => {
    update((t) => ({ ...t, agents: [...t.agents.filter((a) => a.name !== name), { name, line: sentence, team, connected: false }] }));
    setAdded(true);
  };
  return (
    <Page narrow>
      <PageHead back={["Team", "/team"]} title="Add an agent" />
      {!where ? (
        <Section title="Where is it?">
          <div className="mkopts mkopts-2">
            <button type="button" className="mkopt" onClick={() => setWhere("exists")}><b>It exists in another tool</b><span>An agent your team already runs in Claude, Cursor or elsewhere. Gloo connects to it.</span></button>
            <button type="button" className="mkopt" onClick={() => go("/team/agents/new/make")}><b>Make one in Gloo</b><span>Write its instructions here, and choose what it knows and where it works.</span></button>
          </div>
        </Section>
      ) : (
        <>
          <p className="mkfrom">An agent that <b>exists in another tool</b>. {!added && <button type="button" className="clink" onClick={() => setWhere(null)}>Change</button>}</p>
          <Section title="What does it do?">
            <input className="mkin" type="text" value={sentence} readOnly={added} aria-label="What it does, in one sentence" onChange={(e) => setSentence(e.target.value)} />
            <NameRows name={name} onRename={setRenamed} team={team} />
          </Section>
          <Section title="What it may do">
            <Rows>{MAY.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows>
            <p className="cmuted csmall">The same for every agent. An agent has no role.</p>
          </Section>
          {added ? (
            <Section title="Connect it"><ConnectIt keyShown /></Section>
          ) : (
            <Foot note="Nothing connects yet. The next step shows how to connect it."><Button variant="primary" disabled={!sentence.trim() || !name.trim()} onClick={add}>Add agent</Button></Foot>
          )}
          {added && <Foot note={`${name} is in Team. It says “Not connected yet” until it connects.`}><Button onClick={() => go("/team")}>Back to Team</Button></Foot>}
        </>
      )}
    </Page>
  );
}

// ---------- 4. Make an agent in Gloo ----------

type AgentDraft = { sentence: string; renamed: string | null; ins: string };
const DRAFT_KEY = "gloo-prototype:agent-draft";
const baseAgent = (): AgentDraft => ({
  sentence: "Reviews Account screens before they go to design review", renamed: null,
  ins: "You review screens of the Account area against Roda.\n1. Read the screen and list the components it uses.\n2. Check each one against its Must rules, and say which rule fails and why.\n3. Check the pattern, if Roda has one for this problem.\n4. Never say a screen is approved. Say what you found.",
});
const loadDraft = (): AgentDraft => { try { const s = sessionStorage.getItem(DRAFT_KEY); return s ? (JSON.parse(s) as AgentDraft) : baseAgent(); } catch { return baseAgent(); } };
const saveDraft = (d: AgentDraft | null) => { try { if (d) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); else sessionStorage.removeItem(DRAFT_KEY); } catch { /* private mode */ } };

export function NewAgentPage() {
  const toast = useToast();
  const [d, setD] = useState(loadDraft);
  const set = (p: Partial<AgentDraft>) => setD((x) => { const n = { ...x, ...p }; saveDraft(n); return n; });
  const name = d.renamed ?? suggestName(d.sentence);
  const chip = (n: string, r: string) => <button type="button" className="onode" data-k="plain" onClick={() => go(r)}>{n}</button>;
  const addBtn = (what: string) => <button type="button" className="clink" onClick={() => toast(`Adding ${what} from AI assets is not designed yet`)}>Add</button>;
  return (
    <Page narrow>
      <PageHead back={["Team", "/team"]} title="New agent" meta="Made in Gloo. Your draft, saved." />
      <Section title="What does it do?">
        <input className="mkin" type="text" value={d.sentence} aria-label="What it does, in one sentence" onChange={(e) => set({ sentence: e.target.value })} />
        <NameRows name={name} onRename={(n) => set({ renamed: n })} team={teamFor(name)} />
      </Section>
      <Section title="Instructions">
        <textarea className="tjta" value={d.ins} spellCheck={false} aria-label="Instructions" rows={6} onChange={(e) => set({ ins: e.target.value })} />
        <div><Button variant="quiet" size="sm" onClick={() => askGloo({ q: `Draft the instructions for an agent that ${d.sentence.charAt(0).toLowerCase() + d.sentence.slice(1)}` })}>Draft with Gloo</Button></div>
        <p className="cmuted csmall">This is what the agent is told every time. Principles and Must rules of Roda are added by Gloo, so you do not repeat them.</p>
      </Section>
      <Section title="Equipped with">
        <Rows>
          <Row label="Skills" mid={<span className="jchips">{chip("Review a screen", "/ai-assets/skills/review-a-screen")}{addBtn("a skill")}</span>} />
          <Row label="Knowledge" mid={<span className="jchips">{chip("Customer research 2026", "/ai-assets/knowledge/customer-research-2026")}{addBtn("knowledge")}</span>} />
        </Rows>
      </Section>
      <Section title="Runs on">
        <Rows>
          <Row label="Model" mid="Ginga's own, connected in Integrations" status={<button type="button" className="clink" onClick={() => go("/integrations")}>Change</button>} />
          <Row label="Works in" mid="Figma, Claude, Slack" status={<button type="button" className="clink" onClick={() => toast("Choosing where it works is not designed yet")}>Change</button>} />
        </Rows>
      </Section>
      <Section title="What it may do">
        <p className="cmuted">Read everything and propose, with a person reviewing. Never approve, release or change roles. The same for every agent.</p>
      </Section>
      <Foot note="A new agent is a proposal. It joins Team when it is approved.">
        <Button onClick={() => toast(`Try it runs this draft of ${name} on a screen you choose. Not built in the prototype.`)}>Try it</Button>
        <Button variant="primary" disabled={!d.sentence.trim() || !d.ins.trim()} onClick={() => { saveDraft(null); toast(`${name} is proposed. It joins Team when it is approved.`); go("/team"); }}>Review and propose</Button>
      </Foot>
    </Page>
  );
}

// ---------- 5. Change a role ----------

export function ChangeRoleDialog({ m, open, onClose }: { m: Member; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const { team, update } = useTeam();
  const role = m.role ?? "Reader";
  const [to, setTo] = useState<Role>(role === "Owner" ? "Maintainer" : "Owner");
  const [why, setWhy] = useState(m.name === "Ana Lima" ? "Ana takes over DesignOps while Marta is away" : "");
  const c = roleChange({ ...m, role }, to, team);
  const n = first(m.name);
  const done = () => { update((t) => applyRole(t, { ...m, role }, to, why.trim(), nowTime())); toast(`${m.name} is now ${to}. It is on the record.`); onClose(); };
  return (
    <Dialog open={open} title={`Role of ${m.name}`} onClose={onClose}>
      <div className="tjdlg">
        <div className="tjf"><div><Pick label="Role" value={to} options={ROLES} onChange={setTo} /></div><p className="tjnote">{c.line}</p></div>
        <label className="tjf"><span className="cmuted csmall">Why</span><input className="mkin" type="text" value={why} onChange={(e) => setWhy(e.target.value)} /></label>
        <Foot note={`It takes effect now. It goes on the record, and ${n} is told.`}>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!c.ok || !why.trim()} onClick={done}>Change role</Button>
        </Foot>
      </div>
    </Dialog>
  );
}

// ---------- 6. Someone leaves ----------

export function LeaveDialog({ m, open, onClose }: { m: Member; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const { team, update } = useTeam();
  const rows = leaveRows(m, team);
  const [l, setL] = useState<Leave>(() => Object.fromEntries(rows.map((r) => [r.key, r.options[0]])) as Leave);
  const [why, setWhy] = useState(m.name === "Marta Reis" ? "Marta moved to another company" : "");
  const n = first(m.name);
  const done = () => { update((t) => applyLeave(t, m, l, why.trim(), team, nowTime())); toast(`${m.name} is no longer in Roda. It is on the record.`); onClose(); go("/team"); };
  return (
    <Dialog open={open} title={`Remove ${m.name} from Roda`} onClose={onClose}>
      <div className="tjdlg">
        <p className="tjnote">{rows.length ? `What ${n} holds is passed on in the same step, so nothing is left without someone.` : `${n} holds nothing that needs passing on.`}</p>
        {rows.length > 0 && <Rows>{rows.map((r) => (
          <Row key={r.key} label={r.label} mid={<span className="cmuted">{r.verb}</span>}
            status={<Pick size="sm" label={`${r.label}, ${r.verb.toLowerCase()}`} value={l[r.key] ?? r.options[0]} options={r.options} onChange={(v) => setL((x) => ({ ...x, [r.key]: v }))} />} />
        ))}</Rows>}
        {l.owner && <p className="cmuted csmall">{ownerLine(l.owner, team, m.name)}</p>}
        <label className="tjf"><span className="cmuted csmall">Why</span><input className="mkin" type="text" value={why} onChange={(e) => setWhy(e.target.value)} /></label>
        <Foot note={`It goes on the record. What ${n} did stays there under ${n}'s name.`}>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!why.trim()} onClick={done}>Remove and pass on</Button>
        </Foot>
      </div>
    </Dialog>
  );
}
