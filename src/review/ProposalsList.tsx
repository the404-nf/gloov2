import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { Fold, Folds, Item, Items, Page, PageHead, Row, Rows, Section } from "../components/Calm.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { go } from "../lib/router.ts";
import { AGENT } from "../agent/bits.tsx";
import { useStory } from "../agent/useStory.ts";
import type { Entry } from "./inbox.ts";
import { useInbox } from "./useInbox.ts";
import { useReview } from "./useReview.ts";
import "./proposal.css";

/** Proposals in Roda, by what they ask of you: waiting on you, yours, and the rest folded. Record one click away. */
export function ProposalsList() {
  const toast = useToast();
  const { proposal: p } = useReview();
  const { story } = useStory();
  const all = useInbox();
  const [record, setRecord] = useState(false);
  const [rec, setRec] = useState<"all" | "agents">("all");

  const open = (e: Entry) => (e.href ? go(e.href) : toast("Only the Button hover and Destructive Button proposals are built in this prototype"));
  const item = (e: Entry) => {
    const sub = e.group === "yours" ? `${e.object}, ${e.id === "confirm" ? "edited" : "proposed"} ${e.when}` : `${e.object}, from ${e.from} ${e.when}`;
    return <Item key={e.id} title={e.title} sub={sub} status={e.status} tone={e.group === "you" ? "you" : e.tone === "warn" ? "warn" : undefined} onClick={() => open(e)} />;
  };
  const you = all.filter((e) => e.group === "you"), yours = all.filter((e) => e.group === "yours"), other = all.filter((e) => e.group === "other");

  if (record) {
    const ev: [string, string, string, boolean][] = [
      ...(story.step >= 4 ? [[AGENT, "sent revision 2 of Add a Destructive Button.", "Wed 09:16", true] as [string, string, string, boolean]] : []),
      ...(story.step >= 3 ? [[AGENT, "proposed Add a Destructive Button, confirmed by Rafa.", "Tue 14:09", true] as [string, string, string, boolean]] : []),
      [AGENT, "read Button and ddr-019.", "Tue 14:03", true],
      [AGENT, "connected for the first time, with Rafa Lima.", "Tue 14:02", true],
      ["Leandro", `proposed ${p.name}.`, "Tue 14:02", false],
      ["Lint agent", "checked 3 drafts.", "Tue 13:40", true],
    ];
    return (
      <Page narrow>
        <PageHead title="Record" meta="Everything that happened to proposals in Roda, people and agents." actions={<Button variant="quiet" size="sm" onClick={() => setRecord(false)}>Back to proposals</Button>} />
        <Section title="Events">
          <div><Segmented label="Show" value={rec} onChange={setRec} options={[{ value: "all", label: "All" }, { value: "agents", label: "Agents" }]} /></div>
          <Rows>{ev.filter((e) => rec === "all" || e[3]).map(([who, what, t], i) => <Row key={i} label={t} mid={<><b>{who}</b> {what}</>} />)}</Rows>
        </Section>
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHead title="Proposals" actions={<Button variant="quiet" size="sm" onClick={() => setRecord(true)}>Record</Button>} />
      {you.length > 0 && <Section title="Waiting on you"><Items>{you.map(item)}</Items></Section>}
      {yours.length > 0 && <Section title="Yours"><Items>{yours.map(item)}</Items></Section>}
      {other.length > 0 && (
        <Folds><Fold summary={`${other.length} more in Roda that don't need you`}><Items>{other.map(item)}</Items></Fold></Folds>
      )}
    </Page>
  );
}
