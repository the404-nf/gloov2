import { useState } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { DotNote, Page, PageHead, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { useStory } from "../agent/useStory.ts";
import { byDay, findRecord, older, recordOf, recordYaml, teamLines, type RecLine, type Who } from "../data/record.ts";
import { go } from "../lib/router.ts";
import { useReview } from "../review/useReview.ts";
import { useTeam } from "./useTeam.ts";
import "./record.css";

/** The record: who changed what in Roda, and when? Nobody can edit it. */
export function RecordPage() {
  const toast = useToast();
  const { proposal, review } = useReview();
  const { story } = useStory();
  const [q, setQ] = useState("");
  const [who, setWho] = useState<Who | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [showOlder, setShowOlder] = useState(false);
  const [agentView, setAgentView] = useAgentView();
  const { t } = useTeam();
  const recent = [...teamLines(t.record), ...recordOf(proposal, review, story)];
  const all = [...recent, ...(showOlder ? older : [])];
  const days = byDay(findRecord(all, q, who));

  const line = (l: RecLine) => {
    const isOpen = open === l.id;
    const o = l.open;
    return (
      <div key={l.id} className="rec" data-open={isOpen || undefined}>
        <button type="button" className="crow" data-link={o ? true : undefined} data-note={l.override || undefined} aria-expanded={o ? isOpen : undefined} onClick={() => o && setOpen(isOpen ? null : l.id)}>
          <span className="crow-l">{l.by}</span>
          <span className="crow-m">{l.line}</span>
          <span className="crow-s rls">{l.override && <DotNote text="Override, with a reason" tone="warn" />}<span>{l.time}</span></span>
        </button>
        {isOpen && o && (
          <div className="recx">
            <dl>
              <dt>What changed</dt><dd>{o.changed}</dd>
              {o.reason && <><dt>Reason</dt><dd>{o.reason}</dd></>}
              {o.from && <><dt>Came from</dt><dd>{o.from[1] ? <button type="button" className="clink" onClick={() => go(o.from![1]!)}>{o.from[0]}</button> : o.from[0]}, {o.from[2]}</dd></>}
              {o.released && <><dt>Released in</dt><dd>{o.released[1] ? <button type="button" className="clink" onClick={() => go(o.released![1]!)}>{o.released[0]}</button> : o.released[0]}</dd></>}
            </dl>
            {(o.from?.[1]?.startsWith("/proposals") || o.undo) && (
              <div className="recx-a">
                {o.from?.[1]?.startsWith("/proposals") && <Button variant="quiet" size="sm" onClick={() => go(o.from![1]!)}>Open the proposal</Button>}
                {o.undo && <Button variant="quiet" size="sm" onClick={() => toast("Undoing opens as a draft proposal, reviewed like any other. Not built in the prototype.")}>Propose to undo it</Button>}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <Page>
      <PageHead title="Record" meta="Everything that changed in Roda. Nobody can edit it."
        agent actions={<>
          <Button size="sm" onClick={() => toast("Export is not designed yet. It gives a file for an audit.")}>Export</Button>
        </>} />
      {agentView ? (
        <div className="csec">
          <p className="cmuted csmall">What an agent gets when it asks what happened to something. Here, Button since 1 December.</p>
          <pre className="cpre">{recordYaml([...recent, ...older])}</pre>
        </div>
      ) : (
        <>
          <div className="recbar">
            <label className="cfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in the record" aria-label="Find in the record" autoComplete="off" /></label>
            <Segmented label="Who" value={who} onChange={setWho} options={[{ value: "all", label: "Everyone" }, { value: "people", label: "People" }, { value: "agents", label: "Agents" }, { value: "integrations", label: "Integrations" }]} />
          </div>
          {days.length ? days.map((d) => (
            <Section key={d.day} title={d.label}><div className="crows">{d.lines.map(line)}</div></Section>
          )) : <p className="cmuted">Nothing in the record matches.</p>}
          {!showOlder && <button type="button" className="clink-q" onClick={() => setShowOlder(true)}>Older</button>}
          {showOlder && <p className="cmuted csmall">That is everything the prototype holds. The record keeps every line.</p>}
        </>
      )}
    </Page>
  );
}

/** A quiet link at the bottom of an Activity tab: this tab is the record, filtered to the page. */
export const RecordLink = () => <button type="button" className="clink-q" onClick={() => go("/record")}>Open the record</button>;
