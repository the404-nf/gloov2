import { useState, type ReactNode } from "react";
import { Icon } from "../components/Icon.tsx";
import { Button } from "../components/Button.tsx";
import { Avatar } from "../components/Avatar.tsx";
import { Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { dis, org, people } from "../data/elos.ts";
import { go } from "../lib/router.ts";
import { useInbox } from "../review/useInbox.ts";
import { waitingOnYou } from "../review/inbox.ts";
import { OrgSwitcher } from "../shell/OrgSwitcher.tsx";
import { GlooLogo } from "../components/GlooLogo.tsx";
import { DeleteDialog } from "../components/DeleteDialog.tsx";
import { findOrgPeople, orgPeople, PEOPLE_SHOWN, SHARED, WHO_JOINS, type OrgRow } from "../data/org.ts";
import { first, personRoute } from "../data/people.ts";
import { usePersisted } from "../lib/persist.ts";
import { useReview } from "../review/useReview.ts";
import { Pick } from "./TeamJobs.tsx";
import { useTeam } from "./useTeam.ts";
import "./system.css";
import "./making.css";
import "./team.css";
import "./account.css";
import "../shell/shell.css";
import "./org.css";
import { Wordmark } from "../roda/Logo.tsx";

/** A small composition drawn from a design infrastructure's own look, so each card looks like itself. Nobody uploads a cover. */
function Preview({ id }: { id: string }) {
  // Roda is drawn in Ginga's own look: the client's system, not Gloo's (handoff 15).
  if (id === "roda") return (
    <span className="dicv" data-di="roda" data-ds-theme="default" data-mode="light" aria-hidden>
      <span className="pc"><span className="pimg"><i className="pbg" /></span><i className="pl w60" /><i className="pl w40 dim" /><i className="pb wide" /></span>
      <span className="pcol"><Wordmark className="pwm" /><i className="pin" /><span className="pr"><i className="psz on" /><i className="psz" /><i className="psz" /><i className="psz" /></span></span>
    </span>
  );
  return (
    <span className="dicv" data-di="backstage" aria-hidden>
      <span className="pcol"><span className="pr"><i className="ptab on" /><i className="ptab" /><i className="ptab" /></span><span className="ptb"><i /><i /><i /><i /></span></span>
      <span className="pcol nar"><i className="pin" /><i className="pin" /><i className="pb wide" /></span>
    </span>
  );
}

export type OrgHere = "home" | "shared" | "people" | "settings" | "account" | "new";

/** The organization's own sidebar and page frame. Settings shows to Admins only. */
export function OrgShell({ here, children }: { here: OrgHere; children: ReactNode }) {
  const toast = useToast();
  const { viewer } = useReview();
  const admin = viewer !== "ana";
  const [navOpen, setNavOpen] = useState(false);
  const link = (h: OrgHere, route: string, icon: string, label: string) => <a href={"#" + route} aria-current={here === h ? "page" : undefined}><span className="nav-tw" /><Icon name={icon} />{label}</a>;
  return (
    <div className="app" data-nav-open={navOpen || undefined}>
      <aside className="side">
        <div className="side-top">
          <a className="side-logo" href="#/org" aria-label="Gloo"><GlooLogo size="sidebar" /></a>
          <OrgSwitcher here="org" />
          <button className="search" onClick={() => toast("Search across design infrastructures is not designed yet")}><Icon name="search" />Search or ask<span className="kbd">⌘K</span></button>
        </div>
        <nav className="nav" aria-label="Organization">
          {link("home", "/org", "home", "Home")}
          {link("shared", "/org/shared", "layers", "Shared")}
          {link("people", "/org/people", "people", "People")}
          {admin && link("settings", "/org/settings", "gear", "Settings")}
        </nav>
        <div className="side-foot"><div className="me"><a className="me-a" href="#/org/account" title="Your account"><Avatar person={viewer === "ana" ? people.ana : people.leandro} />{viewer === "ana" ? "Ana" : "Leandro"}</a></div></div>
      </aside>
      <section className="main" onClick={(e) => { if (navOpen && !(e.target as Element).closest(".burger")) setNavOpen(false); }}>
        <div className="bar obar"><Button className="burger" variant="quiet" size="sm" aria-label="Open navigation" leadingIcon={<Icon name="menu" />} onClick={() => setNavOpen(true)} /></div>
        <div className="scroll">{children}</div>
      </section>
    </div>
  );
}

/** The organization home: which design infrastructure do I go into? A door, not a dashboard. */
export function OrgPage() {
  const toast = useToast();
  const waits = waitingOnYou(useInbox());
  return (
    <OrgShell here="home">
      <Page>
        <PageHead title={org.name} meta={`${dis.length} design infrastructures.`} actions={<Button onClick={() => go("/org/new")}>New design infrastructure</Button>} />
        {waits.length > 0 && <Section title="Needs your attention">
          <div className="orows"><Rows>{waits.map((e) => <Row key={e.id} label={e.title} mid={`In Roda. Waits on your review.`} status="Proposal" onClick={() => go(e.href ?? "/proposals")} />)}</Rows></div>
        </Section>}
        <Section title="Design infrastructures">
          <div className="dis">{dis.map((d) => (
            <button key={d.id} type="button" className="di" onClick={() => (d.route ? go(d.route) : toast(`${d.name} is not built in the prototype`))}>
              <Preview id={d.id} />
              <span className="dtx"><b>{d.name}</b><span>{d.line}</span></span><span className="drl">{d.role}</span>
            </button>
          ))}</div>
        </Section>
        <Section title="Shared by both" note={undefined}>
          <Rows>
            <Row label="Principles" mid="4 principles, such as “Always accessible”" onClick={() => go("/org/shared")} />
            <Row label="Brand" mid="The Ginga logo and tone of voice" onClick={() => go("/org/shared")} />
            <Row label="Knowledge" mid="Customer research 2026" onClick={() => go("/org/shared")} />
          </Rows>
          <p className="cmuted csmall">Looked after by DesignOps. A change to one of these reaches Roda and Backstage.</p>
        </Section>
      </Page>
    </OrgShell>
  );
}

/** Shared: what every design infrastructure starts from. Plain rows, each opening its page in Roda. */
export function SharedPage() {
  const toast = useToast();
  return (
    <OrgShell here="shared">
      <Page>
        <PageHead title="Shared" meta="What every design infrastructure at Ginga starts from." actions={<Button size="sm" onClick={() => toast("Sharing something new is not designed yet")}>Share something</Button>} />
        {SHARED.map((g) => (
          <Section key={g.title} title={<>{g.title}{g.rows.length > 1 && g.title === "Principles" && <span className="ccnt">{g.rows.length}</span>}</>}>
            <Rows>{g.rows.map(([n, l, r]) => <Row key={n} label={n} mid={l} onClick={() => go(r)} />)}</Rows>
          </Section>
        ))}
        <p className="cmuted csmall maxp">Looked after by DesignOps. A change here is a proposal, and it reaches Roda and Backstage when it is released. A design infrastructure can add its own or be stricter. It cannot break what is shared.</p>
      </Page>
    </OrgShell>
  );
}

/** People: everyone at Ginga and where they work. Agents are not here; they belong to a Team. */
export function OrgPeoplePage() {
  const toast = useToast();
  const { t, team } = useTeam();
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const rows = orgPeople(team, t.invites);
  const found = findOrgPeople(rows, q);
  const shown = q || all ? found : found.slice(0, PEOPLE_SHOWN);
  const row = (r: OrgRow) => {
    const inner = <>
      <span className="av">{r.name[0].toUpperCase()}</span>
      <span className="prin-t"><b>{r.name}</b><small>{r.line}</small></span>
      <span className="tm-l" />
      <span className="tm-w">{r.mark && <span className="omark">{r.mark}</span>}</span>
    </>;
    return r.invite ? <div key={r.name + r.line} className="tm-o tm-inv">{inner}</div>
      : <button key={r.name} type="button" className="tm-o" onClick={() => (r.roda ? go(personRoute(r.name)) : toast(`${first(r.name)} works only in Backstage, which is not built in the prototype`))}>{inner}</button>;
  };
  return (
    <OrgShell here="people">
      <Page>
        <PageHead title="People" meta="Everyone at Ginga, and where they work." actions={<Button variant="primary" size="sm" onClick={() => go("/org/invite")}>Invite people</Button>} />
        <div className="csec">
          <input className="mkin ofind" type="search" value={q} placeholder="Find a person" aria-label="Find a person" onChange={(e) => setQ(e.target.value)} />
          {found.length ? <div className="clist tm">{shown.map(row)}</div> : <p className="cmuted">Nobody at Ginga has that name.</p>}
          {!q && !all && found.length > PEOPLE_SHOWN && <div><button type="button" className="clink-q" onClick={() => setAll(true)}>{found.length - PEOPLE_SHOWN} more</button></div>}
        </div>
        <p className="cmuted csmall maxp">An Admin looks after Ginga itself: people, settings and what is shared. What a person may do in Roda or Backstage is their role there.</p>
      </Page>
    </OrgShell>
  );
}

/** Settings for all of Ginga. Admins only. */
export function OrgSettingsPage() {
  const toast = useToast();
  const [who, setWho] = usePersisted<"invited" | "domain">("whoJoins", "invited");
  const [del, setDel] = useState(false);
  const act = (label: string, what: string) => <button type="button" className="clink" onClick={() => toast(`${what} is not designed yet`)}>{label}</button>;
  return (
    <OrgShell here="settings">
      <Page>
        <PageHead title="Settings" meta="For all of Ginga. Only Admins see this page." />
        <Section title="Ginga"><Rows>
          <Row label="Name" mid="Ginga" status={act("Change", "Renaming Ginga")} />
          <Row label="Address" mid={<span className="cmono">gloo.example/ginga</span>} status={act("Change", "Changing the address")} />
        </Rows></Section>
        <Section title="Getting in">
          <Rows>
            <Row label="Who can join" status={<Pick size="sm" label="Who can join" value={who} options={[{ value: "invited", label: "Only invited people" }, { value: "domain", label: "Anyone at ginga.example" }]} onChange={setWho} />} />
            <Row label="Sign in with" mid="Email and password, a link by email, or Google" status={act("Change", "Choosing how people sign in")} />
            <Row label="Single sign-on" mid="Not set up" status={act("Set up", "Single sign-on")} />
          </Rows>
          <p className="cmuted csmall">{WHO_JOINS[who]}</p>
        </Section>
        <Section title="AI model">
          <Rows><Row label="Runs on" mid="Claude, through Ginga's own account" status={act("Change", "Choosing a model")} /></Rows>
          <p className="cmuted csmall">Gloo and the agents made in Gloo use it. Ginga pays its provider. Gloo does not train on what is in Ginga.</p>
        </Section>
        <Section title="Roles"><Rows><Row label="In use" mid="Reader, Contributor, Maintainer, Owner" status={act("Customize", "Custom roles")} /></Rows></Section>
        <Section title="Plan"><Rows><Row label="Team" mid="14 people, 2 design infrastructures" status={act("Manage", "The plan")} /></Rows></Section>
        <Section title="Delete">
          <div className="odel"><span className="cmuted">Deletes Ginga, its design infrastructures and everything in them.</span><Button variant="danger" onClick={() => setDel(true)}>Delete Ginga</Button></div>
        </Section>
        {del && <DeleteDialog open name="Ginga" what="This deletes Roda, Backstage and what Ginga shares, for all 14 people. Agents and tools connected to them stop working. It cannot be undone."
          note="The other Admins are told." onClose={() => setDel(false)} onDelete={() => { setDel(false); toast("In the prototype nothing is deleted. Ginga would be gone now, and the other Admins told."); }} />}
      </Page>
    </OrgShell>
  );
}

type Start = "have" | "copy" | "nothing";
const STARTS: [Start, string, string][] = [["have", "What you have", "Gloo reads a Figma library or a code repository."], ["copy", "A copy of Roda", "Its tokens and components, yours to change."], ["nothing", "Nothing", "An empty one. You build it in Gloo."]];

/** A new design infrastructure: a name, what it is for, and where it starts. The onboarding comes after. */
export function NewDiPage() {
  const toast = useToast();
  const [name, setName] = useState("Atlas");
  const [line, setLine] = useState("Ginga's partner portal");
  const [start, setStart] = useState<Start>("have");
  const n = name.trim();
  return (
    <OrgShell here="new">
      <Page narrow>
        <PageHead back={["Ginga", "/org"]} title="New design infrastructure" />
        <Section title="Name"><input className="mkin" type="text" value={name} aria-label="Name" onChange={(e) => setName(e.target.value)} /></Section>
        <Section title="What is it for?"><input className="mkin" type="text" value={line} aria-label="What it is for, in one sentence" onChange={(e) => setLine(e.target.value)} /></Section>
        <Section title="Start from">
          <div className="mkopts" role="radiogroup" aria-label="Start from">{STARTS.map(([id, b, l]) => (
            <button key={id} type="button" role="radio" aria-checked={start === id} className="mkopt" onClick={() => setStart(id)}><b>{b}</b><span>{l}</span></button>
          ))}</div>
          <p className="cmuted csmall">Whatever you choose, it starts with what Ginga shares: 4 principles, the brand and the knowledge.</p>
        </Section>
        <div className="mkbot"><span className="cmuted csmall">You become its Owner. Nobody else sees it until you invite them.</span>
          <Button variant="primary" disabled={!n} onClick={() => toast(`${n} would be created now. What comes next is the onboarding, not designed yet.`)}>{n ? `Create ${n}` : "Create"}</Button></div>
      </Page>
    </OrgShell>
  );
}
