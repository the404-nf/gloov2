import { useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { DotNote, Group, Groups, Page, PageHead, Row, Rows, Status } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import {
  compareGroups, designAndCode, LLMS_TXT, MCP_ADDRESS, notConnected, roles, themeCards, themeTints, tints, toolSteps,
  variations, whereAsk, yourTools, type Conn, type Member, type Role,
} from "../data/system.ts";
import { personRoute } from "../data/people.ts";
import { rodaInvites, inviteRoleLine, type Invite } from "../data/team.ts";
import { useTeam } from "./useTeam.ts";
import "./team.css";
import { go } from "../lib/router.ts";
import { usePersisted } from "../lib/persist.ts";
import { cssVar, pointsTo, type Mode } from "../lib/tokens.ts";
import { useInbox } from "../review/useInbox.ts";
import { compare } from "./logic.ts";
import "./system.css";

/** A button whose label says "Copied" for a moment after it copies. */
function CopyButton({ text, label, variant = "quiet" }: { text: string; label: string; variant?: "primary" | "quiet" }) {
  const [done, setDone] = useState(false);
  return <Button variant={variant} size="sm" onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1400); }}>{done ? "Copied" : label}</Button>;
}

/** Inline `code` in a sentence becomes mono. */
const withCode = (t: string): ReactNode => t.split("`").map((part, i) => (i % 2 ? <span key={i} className="cmono">{part}</span> : part));

/** Integrations: what Roda is connected to, and does any of it need me? Tools and pipes, not people. */
export function IntegrationsPage() {
  const toast = useToast();
  const [figmaOk, setFigmaOk] = usePersisted("figmaSignedIn", false);
  const [tool, setTool] = useState("claude");
  const conn = (c: Conn, status: ReactNode, onClick: () => void) => (
    <button key={c.name} type="button" onClick={onClick}>
      <span className="th th-mark">{c.mark}</span>
      <span className="prin-t"><b>{c.name}</b><small className={c.mono ? "cmono" : undefined}>{c.sub}</small></span>
      {status}
    </button>
  );
  const quiet = (s: string) => <span className="crow-s">{s}</span>;
  return (
    <Page>
      <PageHead status={!figmaOk && <Status tone="you" lead="Waiting on you.">Figma needs you to sign in again.</Status>}
        title="Integrations" meta="Where Roda comes from, and where it is used."
        actions={<Button size="sm" onClick={() => toast("Adding an integration is not designed yet")}>Add an integration</Button>} />
      <Groups>
        <Group title="Connect an agent or an AI tool">
          <div className="gbody">
            <p className="cmuted maxp">One address gives Claude, Cursor, Lovable or Codex all of Roda: its principles, components, tokens and their rules.</p>
            <div className="addr"><span className="cmono">{MCP_ADDRESS}</span><CopyButton variant="primary" text={MCP_ADDRESS} label="Copy address" /></div>
            <div className="steps">
              <Segmented label="Tool" value={tool} options={toolSteps.map(([k, l]) => ({ value: k, label: l }))} onChange={setTool} />
              <p className="maxp">{withCode(toolSteps.find(([k]) => k === tool)![2])}</p>
            </div>
            <p className="cmuted csmall maxp">A connected agent reads everything in Roda and gets the principles first. It can propose a change. A person approves every proposal.</p>
          </div>
        </Group>
        <Group title="Design and code" count={designAndCode.length}>
          <div className="gbody">
            <p className="cmuted csmall">Changes from these come in as proposals.</p>
            <div className="clist ig">{designAndCode.map((c) => c.name === "Figma" && !figmaOk
              ? conn(c, <DotNote text="Sign in again" tone="you" />, () => { setFigmaOk(true); toast("Signed in to Figma again. Sync is back on."); })
              : conn(c, quiet(c.status), () => toast(`The page of one integration is not designed yet`)))}</div>
          </div>
        </Group>
        <Group title="Your AI tools" count={yourTools.length}>
          <div className="gbody">
            <p className="cmuted csmall">The tools you connected with the address above. Everyone who works on Roda, people and agents, is in <button type="button" className="clink" onClick={() => go("/team")}>Team</button>.</p>
            <div className="clist ig">{yourTools.map((c) => conn(c, quiet(c.status), () => toast("The page of one integration is not designed yet")))}</div>
          </div>
        </Group>
        <Group title="Where people ask" count={whereAsk.length}>
          <div className="gbody">
            <p className="cmuted csmall">Gloo answers questions about Roda there.</p>
            <div className="clist ig">{whereAsk.map((c) => conn(c, quiet(c.status), () => toast("The page of one integration is not designed yet")))}</div>
          </div>
        </Group>
        <Group title="Model and text file" count={2}>
          <div className="gbody">
            <Rows>
              <Row label="Model Gloo writes with" mid="Claude, with the key Ginga brought" status={<Button variant="quiet" size="sm" onClick={() => toast("Choosing a model is not designed yet")}>Change</Button>} />
              <Row label="Text file for any AI" mid={<span className="cmono">{LLMS_TXT}</span>} status={<CopyButton text={LLMS_TXT} label="Copy link" />} />
            </Rows>
          </div>
        </Group>
        <Group title="Not connected" count={notConnected.length}>
          <div className="gbody">
            <Rows>{notConnected.map(([n, m]) => <Row key={n} label={n} mid={m} status={<Button variant="quiet" size="sm" onClick={() => toast(`Connecting ${n} is not designed yet`)}>Connect</Button>} />)}</Rows>
          </div>
        </Group>
      </Groups>
    </Page>
  );
}

/** Team: who works on Roda, and what may each one do? People and agents in the same shape. */
export function TeamPage() {
  const toast = useToast();
  const waits = useInbox().some((e) => e.id === "p-142" && e.group === "you");
  const { t, team, agents, update } = useTeam();
  const row = (m: Member) => {
    const inner = <>
      <span className="av" data-agent={m.agent || undefined}>{m.agent ? <Icon name="agent" size={16} /> : m.name[0]}</span>
      <span className="prin-t"><b>{m.name}{m.you && ", you"}</b>{m.role && <small>{m.role}</small>}</span>
      <span className="tm-l cmuted">{m.looks}</span>
      <span className="tm-w">{m.session && waits && <DotNote text="Waits on you" tone="you" />}{m.pending ? <DotNote text="Not connected yet" tone="note" /> : m.tools}</span>
    </>;
    return <button key={m.name} type="button" onClick={() => (m.route ? go(m.route) : m.session ? go("/team/session") : m.agent ? toast(`The page of ${m.name} is not designed yet`) : go(personRoute(m.name)))}>{inner}</button>;
  };
  const invited = (i: Invite) => (
    <div key={i.email} className="tm-inv">
      <span className="av">{i.email[0].toUpperCase()}</span>
      <span className="prin-t"><b>{i.email}</b><small>{inviteRoleLine(i)}</small></span>
      <span className="tm-l" />
      <span className="tm-w">
        <span className="tm-acts">
          <button type="button" className="clink" onClick={() => toast(`Invite sent again to ${i.email}`)}>Send again</button>
          <button type="button" className="clink" onClick={() => update((x) => ({ ...x, invites: x.invites.filter((y) => y.email !== i.email) }))}>Cancel invite</button>
        </span>
        <span className="tm-sent">Invite sent</span>
      </span>
    </div>
  );
  const count = (r: Role) => { const p = team.filter((m) => m.role === r).length; return p ? `${p} ${p === 1 ? "person" : "people"}` : ""; };
  return (
    <Page>
      <PageHead title="Team" meta={`${team.length} people and ${agents.length} agents work on Roda.`}
        actions={<><Button size="sm" onClick={() => go("/team/agents/new")}>Add an agent</Button>
          <Button variant="primary" size="sm" onClick={() => go("/team/invite")}>Invite people</Button></>} />
      <Groups>
        <Group title="People" count={team.length + rodaInvites(t).length}>
          <div className="gbody">
            <div className="tm-cols cmuted csmall"><span>Name and role</span><span>Looks after</span><span>Works with</span></div>
            <div className="clist tm">{team.map(row)}{rodaInvites(t).map(invited)}</div>
          </div>
        </Group>
        <Group title="Agents" count={agents.length}>
          <div className="gbody">
            <p className="cmuted csmall">Anyone on the team can work with these agents. An agent can read and propose. It never approves.</p>
            <div className="clist tm">{agents.map(row)}</div>
          </div>
        </Group>
        <Group title="Roles" count={roles.length}>
          <div className="gbody"><Rows>{roles.map(([r, m]) => <Row key={r} label={r} mid={m} status={count(r)} />)}</Rows></div>
        </Group>
      </Groups>
    </Page>
  );
}

/** A card with a note shows a dot at its top right, which opens into a tag on hover or focus. */
const CornerNote = ({ text }: { text: string }) => <span className="corner" data-t="warn"><i /><em>{text}</em></span>;

/** Themes and variations: how Roda changes from brand to brand, and is every combination complete? */
export function ThemesPage() {
  const toast = useToast();
  const swatch: Record<string, ReactNode> = {
    light: <span className="vsw" data-mode="light" />, dark: <span className="vsw" data-mode="dark" />,
    hc: <span className="vsw" data-k="hc" />, rg: <span className="vsw" data-k="rg" />,
  };
  return (
    <Page>
      <PageHead title="Themes and variations" meta={`${themeCards.length} themes and ${variations.length} variations.`}
        actions={<><Button size="sm" onClick={() => toast("Adding a variation is not designed yet")}>Add a variation</Button>
          <Button variant="primary" size="sm" onClick={() => toast("A new theme is a full proposal")}>Propose a theme</Button></>} />
      <Groups>
        <Group title="Themes" count={themeCards.length}>
          <div className="gbody">
            <div className="ghead2"><p className="cmuted csmall">A theme is a brand. It changes some tokens of Roda and keeps the rest.</p>
              <button type="button" className="clink-q" onClick={() => go("/themes/compare")}>Compare themes</button></div>
            <div className="tcards">{themeCards.map((t) => (
              <button key={t.id} type="button" className="tcard" onClick={() => toast("The page of one theme is not designed yet")}>
                <span className="tp">{(["light", "dark"] as Mode[]).map((m) => (
                  <i key={m} className="hf" data-mode={m} data-ds-theme={t.id}><i className="ln2" /><i className="ln2" data-s /><i className="bt" style={{ borderRadius: `var(--radius-${t.corner})` }} /></i>
                ))}</span>
                <span className="prin-t"><b>{t.name}</b><small>{t.say}</small></span>
                {t.missing && <CornerNote text={`${t.missing} values missing`} />}
              </button>
            ))}</div>
          </div>
        </Group>
        <Group title="Variations" count={variations.length}>
          <div className="gbody">
            <p className="cmuted csmall">A variation is a way to see any theme. Every theme has all four.</p>
            <div className="clist ig">{variations.map(([id, n, s]) => (
              <button key={id} type="button" onClick={() => toast("The page of one variation is not designed yet")}>
                <span className="th th-mark">{swatch[id]}</span><span className="prin-t"><b>{n}</b><small>{s}</small></span>
                {id === "light" && <span className="crow-s">Default</span>}
              </button>
            ))}</div>
          </div>
        </Group>
        <Group title="Coverage" count={themeCards.length * variations.length}>
          <div className="gbody">
            <p className="cmuted csmall">Every theme in every variation.</p>
            <div className="scroll-x"><div className="cgrid">
              <div className="cg-hd"><span />{variations.map(([id, n]) => <span key={id}>{n}</span>)}</div>
              {themeCards.map((t) => (
                <div key={t.id}><b>{t.name}</b>{variations.map(([id]) => t.missing && id === "hc"
                  ? <span key={id}><DotNote text={`${t.missing} values missing`} tone="warn" /></span>
                  : <span key={id} className="cmuted csmall">Complete</span>)}</div>
              ))}
            </div></div>
          </div>
        </Group>
      </Groups>
    </Page>
  );
}

/** Theme values read the way designers say them: a tint becomes "amber.400 13%". */
const read = (path: string, mode: Mode, theme: string) => {
  const v = pointsTo(path, mode, theme);
  return v.startsWith("#") ? themeTints[v] ?? tints[path.replace(/^color\./, "")] ?? v : v;
};

/** Compare themes: read-only. Two switches and a table, no actions. */
export function CompareThemesPage() {
  const [show, setShow] = useState<"df" | "all">("df");
  const [mode, setMode] = useState<Mode>("light");
  const groups = compare(compareGroups, mode, read);
  const total = groups.reduce((n, g) => n + g.differ, 0);
  const ids = ["default", "joga", "rua"];
  return (
    <Page>
      <PageHead back={["Themes and variations", "/themes"]} title="Compare themes" meta={`${total} of 214 tokens differ between the three themes.`} />
      <div className="csec">
        <div className="ctools">
          <Segmented label="Show" value={show} options={[{ value: "df", label: "Differences" }, { value: "all", label: "All tokens" }]} onChange={setShow} />
          <Segmented label="Variation" value={mode} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} onChange={setMode} />
        </div>
        <div className="scroll-x"><div className="cgrid" data-c="4">
          <div className="cg-hd"><span>Token</span><span>Roda</span><span>Ginga Joga</span><span>Ginga Rua</span></div>
          {groups.filter((g) => show === "all" || g.differ > 0).map((g) => [
            <div key={g.title} className="cg-gh"><b>{g.title}</b><span className="cmuted csmall">{g.differ === 0 ? "All the same" : g.differ === 1 ? "1 differs" : `${g.differ} differ`}</span></div>,
            ...g.rows.filter((r) => show === "all" || r.differs).map((r) => (
              <div key={r.path}>
                <span className="prin-t"><b>{r.name}</b><small className="cmono">{r.path}</small></span>
                {r.cells.map((c, i) => c.same ? <span key={i} className="cmuted csmall">Same</span>
                  : c.color ? <span key={i} className="vv"><i data-mode={mode} data-ds-theme={ids[i]} style={{ background: cssVar(c.color) }} /><span className="cmono">{c.label}</span></span>
                    : <span key={i} className="cmono">{c.label}</span>)}
              </div>
            )),
          ])}
        </div></div>
      </div>
    </Page>
  );
}
