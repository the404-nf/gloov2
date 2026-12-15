import { hay, norm } from "../i18n/t.ts";
import { useAgentView } from "../lib/agentView.ts";
import { useRef, useState } from "react";
import { Button } from "../components/Button.tsx";
import { Ask, DotNote, Group, Groups, Item, Items, Page, PageHead, Row, Rows, Section, Tag } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { MenuItem, Popover } from "../components/Popover.tsx";
import { useToast } from "../components/Toast.tsx";
import { decisions, draft, findDecision, sources, subjects, type Decision, type Kind } from "../data/decisions.ts";
import { go } from "../lib/router.ts";
import { usePersisted } from "../lib/persist.ts";
import { useReview } from "../review/useReview.ts";
import { byMonth, findDecisions, longDate, shortDate } from "./logic.ts";
import "./system.css";

const KINDS: [Kind, string][] = [["components", "Components"], ["tokens", "Tokens"], ["principles", "Principles"], ["themes", "Themes"]];
/** Decisions recorded in this prototype join the seeded ones. Reset prototype clears them. */
const useAdded = () => usePersisted<Decision[]>("decisionsAdded", []);
const useOwner = () => useReview().viewer === "leandro";
const actionLabel = (owner: boolean) => (owner ? "Record a decision" : "Propose a decision");

/** Decisions: why is Roda the way it is? Every decision, newest first, in months. No counts. */
export function DecisionsPage({ about }: { about?: string }) {
  const toast = useToast();
  const owner = useOwner();
  const [added] = useAdded();
  const [q, setQ] = useState("");
  const [kinds, setKinds] = useState<Kind[]>([]);
  const [subject, setSubject] = useState(about);
  const all = [...added, ...decisions];
  const found = findDecisions(all, q, kinds, subject);
  const months = byMonth(found);
  const narrowed = !!(q.trim() || kinds.length || subject);
  const kindOf = subjects.find(([n]) => n.toLowerCase() === subject?.toLowerCase())?.[1];
  const toggle = (k: Kind) => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k]);

  return (
    <Page>
      <PageHead title="Decisions" meta="Why Roda is the way it is."
        actions={<Button variant="primary" onClick={() => go("/decisions/new")}>{actionLabel(owner)}</Button>} />
      <div className="csec">
        <div className="dtools">
          <label className="cfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a decision, or type a component or token" aria-label="Find a decision" autoComplete="off" /></label>
          <div className="dabout"><span className="cmuted csmall">About</span>
            {subject && <span className="dpick">{subject}{kindOf && <small>{kindOf}</small>}<button type="button" aria-label={`Remove ${subject}`} onClick={() => { setSubject(undefined); if (about) history.replaceState(null, "", "#/decisions"); }}><Icon name="close" size={12} /></button></span>}
            {KINDS.map(([k, l]) => <button key={k} type="button" className="dchip" aria-pressed={kinds.includes(k)} onClick={() => toggle(k)}>{l}</button>)}
          </div>
        </div>
        {months.length > 0 ? (
          <Groups key={narrowed ? "n" + q + kinds.join() + subject : "all"}>
            {months.map((m) => (
              <Group key={m.month} title={m.month}>
                <Items>{m.items.map((d) => (
                  <Item key={d.id} title={d.title} sub={`${d.about.join(", ")}. Decided by ${d.by}`} onClick={() => go("/decisions/" + d.id)}
                    status={<span className="dst">{d.asks && <DotNote text="A proposal asks to change it" tone="you" />}{d.replacedBy && <Tag>Replaced</Tag>}<span>{shortDate(d.date)}</span></span>} />
                ))}</Items>
              </Group>
            ))}
          </Groups>
        ) : (
          <div className="cempty">
            <h3 className="csec-h">No decision matches</h3>
            <p className="cmuted">It may never have been written down. Ask Gloo what it knows, or record it now.</p>
            <div className="cempty-a"><Button size="sm" onClick={() => go("/decisions/new")}>{actionLabel(owner)}</Button>
              <Button variant="quiet" size="sm" leadingIcon={<Icon name="spark" />} onClick={() => toast("Ask Gloo opens with your search")}>Ask Gloo</Button></div>
          </div>
        )}
      </div>
    </Page>
  );
}

function agentText(d: Decision) {
  const id = (x: Decision) => `d-${x.date}.${x.id}`;
  const slug = (s: string) => s.toLowerCase().replace(/,/g, "").replace(/\s+/g, "-");
  const prop = d.from?.find(([k]) => k === "Proposal");
  const rel = d.from?.find(([k]) => k === "Released in");
  return `id: ${id(d)}
type: decision
status: ${d.replacedBy ? "replaced" : "active"}
decided: ${d.date}
by: [${[d.by, d.with].filter(Boolean).map((x) => slug(x!).replace("-", ".")).join(", ")}]
decision: ${d.what}
why: ${d.why}${d.considered?.length ? `\nrejected:\n${d.considered.map(([o, w]) => `  - option: ${o.toLowerCase()}\n    because: ${w.toLowerCase()}`).join("\n")}` : ""}
about: [${d.about.map(slug).join(", ")}]${d.changed ? `\nchanged: [${d.changed.map(([n]) => slug(n)).join(", ")}]` : ""}${d.replacedBy ? `\nreplaced_by: ${id(findDecision(d.replacedBy)!)}` : ""}${d.from?.find(([k]) => k === "Replaces") ? `\nreplaces: ${id(findDecision("corner-6")!)}` : ""}${prop ? `\nproposal: ${slug(prop[1])}` : ""}${rel ? `\nrelease: ${rel[1].split(" ").pop()}` : ""}`;
}

/** One decision: a short note, top to bottom. It changes only through a proposal. */
export function DecisionPage({ id }: { id: string }) {
  const toast = useToast();
  const [added] = useAdded();
  const [agentView, setAgentView] = useAgentView();
  const d = findDecision(id, added);
  if (!d) return <Page><PageHead back={["Decisions", "/decisions"]} title="Not found" meta="There is no decision with this address." /></Page>;
  const link = (route?: string) => (route ? () => go(route) : () => toast("Opens that page"));
  return (
    <Page>
      <PageHead back={["Decisions", "/decisions"]} title={d.title}
        status={d.asks && <Ask action={<Button size="sm" onClick={() => go(d.asks![1])}>Review</Button>}>A proposal asks to change it. <span>{d.asks[0]}.</span></Ask>}
        meta={<>Decided on {longDate(d.date)} by {d.by}{d.with ? `, with ${d.with}` : ""}.{d.replacedBy && <> Replaced by <button type="button" className="clink" onClick={() => go("/decisions/" + d.replacedBy)}>{findDecision(d.replacedBy)!.title}</button>.</>}</>}
        agent actions={!d.replacedBy && <Button onClick={() => toast("A change to a decision is a proposal. The old decision stays in the list as Replaced.")}>Propose to change it</Button>} />
      {agentView ? (
        <div className="csec"><p className="cmuted csmall">What an agent reads. It gets the rejected options too, so it does not propose them again.</p><pre className="cpre">{agentText(d)}</pre></div>
      ) : (
        <div className="tabp">
          <Section title="What was decided"><p className="dtext">{d.what}</p></Section>
          <Section title="Why"><p className="dtext">{d.why}</p></Section>
          {d.considered?.length ? <Section title="What else was considered"><Rows>{d.considered.map(([o, w]) => <Row key={o} label={o} mid={w} />)}</Rows></Section> : null}
          {d.changed && <Section title="What it changed"><Rows>{d.changed.map(([n, k, r]) => <Row key={n} label={n} mid={k} onClick={link(r)} />)}</Rows></Section>}
          {d.from && <Section title="Where it comes from"><Rows>{d.from.map(([k, v, when, r]) => <Row key={k} label={k} mid={v} status={when} onClick={link(r)} />)}</Rows></Section>}
        </div>
      )}
    </Page>
  );
}

type Start = "blank" | "proposal" | "slack";
type Opt = [string, string];

/** Writing a decision: one short form that mirrors the decision page. Gloo drafts, a person confirms. */
export function WriteDecisionPage({ start }: { start: Start }) {
  const toast = useToast();
  const owner = useOwner();
  const [added, setAdded] = useAdded();
  const drafted = start !== "blank";
  const [title, setTitle] = useState(drafted ? draft.title : "");
  const [why, setWhy] = useState(drafted ? draft.why : "");
  const [details, setDetails] = useState(drafted ? draft.details : "");
  const [opts, setOpts] = useState<Opt[]>(drafted ? draft.considered : [["", ""]]);
  const [about, setAbout] = useState<Opt[]>(drafted ? draft.about : []);
  const [source, setSource] = useState<Opt | null>(drafted ? sources[start === "slack" ? 1 : 0] : null);
  const [asked, setAsked] = useState(false);
  const [asking, setAsking] = useState(false);
  const [pick, setPick] = useState<"" | "about" | "source">("");
  const [find, setFind] = useState("");
  const firstOpt = useRef<HTMLInputElement>(null);
  const heading = actionLabel(owner);
  const meta = (drafted ? `Gloo drafted this from ${start === "slack" ? "a conversation in #roda-design on Slack" : "the proposal “Deprecate Tooltip”"}. Edit anything, then ${owner ? "record it." : "send it."}` : "Write it as a short note.") + (owner ? "" : " An owner approves it before it is recorded.");
  const setOpt = (i: number, j: 0 | 1, v: string) => setOpts(opts.map((o, k) => (k === i ? (j ? [o[0], v] : [v, o[1]]) as Opt : o)));

  const submit = () => {
    const missing = !title.trim() ? "the sentence" : !why.trim() ? "the why" : !about.length ? "what it is about" : "";
    if (missing) { toast(`Add ${missing} first`); return; }
    if (!opts.some(([o]) => o.trim()) && !asked) { setAsked(true); setAsking(true); return; }
    if (!owner) { toast("Sent to Leandro for approval. It joins the list when approved."); go("/decisions"); return; }
    const kinds = [...new Set(about.map(([, k]) => (k === "Component" ? "components" : k === "Token" || k === "Foundation" ? "tokens" : "principles") as Kind))];
    const id = "rec-" + (added.length + 1);
    setAdded([{ id, title: title.trim(), date: "2026-12-04", by: "Leandro Gravallos", about: about.map(([n]) => n), kinds, what: details.trim() || title.trim(), why: why.trim(),
      considered: opts.filter(([o]) => o.trim()), from: source ? [[source[0], source[1], "4 Dec"]] : undefined }, ...added]);
    toast("Recorded. Agents read it from now on.");
    go("/decisions/" + id);
  };

  const pickable = subjects.filter(([n]) => !about.some(([a]) => a === n) && hay(n).includes(norm(find.trim())));
  return (
    <Page>
      <PageHead back={["Decisions", "/decisions"]} title={heading} meta={meta}
        actions={!drafted && <Button variant="quiet" size="sm" leadingIcon={<Icon name="spark" />} onClick={() => { go("/decisions/new/proposal"); toast("Gloo drafted it from the proposal “Deprecate Tooltip”"); }}>Ask Gloo to draft it</Button>} />
      <div className="tabp dform">
        <Section title={<label htmlFor="d-t">The decision, in one sentence</label>}>
          <input id="d-t" className="dfi" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Controls take their corner from the theme" autoComplete="off" />
          <small className="cmuted csmall">{title.length} of 80</small>
        </Section>
        <Section title={<label htmlFor="d-w">Why</label>}>
          <textarea id="d-w" className="dfi" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="What made this the right call" />
        </Section>
        <Section title={<><label htmlFor="d-d">Details</label> <span className="dopt">Optional</span></>}>
          <textarea id="d-d" className="dfi" rows={2} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Anything the sentence leaves out" />
        </Section>
        <Section title={<>What else was considered <span className="dopt">Optional</span></>}>
          <div className="dopts">{opts.map(([o, w], i) => (
            <div key={i}><input ref={i === 0 ? firstOpt : undefined} className="dfi" aria-label="Option" value={o} onChange={(e) => setOpt(i, 0, e.target.value)} placeholder="The other option" />
              <input className="dfi" aria-label="Why not" value={w} onChange={(e) => setOpt(i, 1, e.target.value)} placeholder="Why not" /></div>
          ))}</div>
          <div><Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} onClick={() => setOpts([...opts, ["", ""]])}>Add an option</Button></div>
        </Section>
        <Section title="What it is about">
          <div className="dabt">
            {about.map(([n, k]) => <span key={n} className="dpick">{n}<small>{k}</small><button type="button" aria-label={`Remove ${n}`} onClick={() => setAbout(about.filter(([a]) => a !== n))}><Icon name="close" size={12} /></button></span>)}
            <span className="rel">
              <Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} aria-expanded={pick === "about"} onClick={() => { setFind(""); setPick(pick === "about" ? "" : "about"); }}>Add a component, token or principle</Button>
              <Popover open={pick === "about"} onClose={() => setPick("")} width={280}>
                <label className="cfind dpfind"><Icon name="search" /><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find in Roda" aria-label="Find in Roda" /></label>
                {pickable.slice(0, 7).map(([n, k]) => <MenuItem key={n} meta={k} onSelect={() => { setAbout([...about, [n, k]]); setPick(""); }}>{n}</MenuItem>)}
              </Popover>
            </span>
          </div>
        </Section>
        <Section title={<>Where it comes from <span className="dopt">Optional</span></>}>
          {source ? <Rows><Row label={source[0]} mid={source[1]} status={<Button variant="quiet" size="sm" onClick={() => setSource(null)}>Remove</Button>} /></Rows> : (
            <span className="rel">
              <Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} aria-expanded={pick === "source"} onClick={() => setPick(pick === "source" ? "" : "source")}>Link a proposal or a conversation</Button>
              <Popover open={pick === "source"} onClose={() => setPick("")} width={300}>
                {sources.map((s) => <MenuItem key={s[1]} meta={s[0]} onSelect={() => { setSource(s); setPick(""); }}>{s[1]}</MenuItem>)}
              </Popover>
            </span>
          )}
        </Section>
        {asking && <div className="dasked"><span>Was anything else on the table? Agents will not propose it again.</span>
          <span className="cempty-a"><Button size="sm" onClick={() => { setAsking(false); firstOpt.current?.focus(); }}>Add an option</Button><Button variant="quiet" size="sm" onClick={() => setAsking(false)}>Skip</Button></span></div>}
        <div className="dacts">
          <Button variant="primary" onClick={submit}>{owner ? "Record decision" : "Send for approval"}</Button>
          <Button onClick={() => { toast("Saved as a draft. Only you can see it."); go("/decisions"); }}>Save as a draft</Button>
        </div>
      </div>
    </Page>
  );
}

/** "All decisions about Button", from the component page. */
export const openDecisionsAbout = (name: string) => go("/decisions/about/" + encodeURIComponent(name));
