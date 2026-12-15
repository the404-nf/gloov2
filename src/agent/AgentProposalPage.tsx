import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { BottomBar, Flag, Fold, Folds, MoreFold, Page, PageHead, Row, Rows, RuleLine, Rules, Section, Status } from "../components/Calm.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { Icon } from "../components/Icon.tsx";
import { useToast } from "../components/Toast.tsx";
import { go } from "../lib/router.ts";
import { cssVar, type Mode } from "../lib/tokens.ts";
import { useReview } from "../review/useReview.ts";
import { AGENT, DangerPreviews } from "./bits.tsx";
import { canApproveVariant, danger, merged, released } from "./story.ts";
import { useStory } from "./useStory.ts";
import "../review/proposal.css";
import "./agent.css";

const ASK = "Pressed is barely different from hover here.";
const MODES: Mode[] = ["light", "dark"];

/** p-142, calmer: the same proposal page people use, in two parts, each with the person who decides it. */
export function AgentProposalPage() {
  const toast = useToast();
  const { viewer, setViewer } = useReview();
  const { story: s, reach, update } = useStory();
  const [ask, setAsk] = useState(false);
  const [text, setText] = useState(ASK);
  const [comments, setComments] = useState<{ who: string; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const leo = viewer !== "ana";
  const day2 = s.step >= 4;
  const done = released(s);
  const isMerged = merged(s);
  const waitingOnAgent = s.asked && !day2;

  if (s.step < 3) return <Page narrow><PageHead back={["Proposals", "/proposals"]} title="Add a Destructive Button" meta="Not proposed yet. The agent's drafts stay private until it proposes." /></Page>;

  const status = done ? <Status tone="done" lead="Released.">In Roda 5.4.0. Button 2.5.0 has a Destructive variant.</Status>
    : isMerged ? <Status tone="done" lead="Merged.">Ships with Roda 5.4.0 on Thursday at 16:00.</Status>
      : waitingOnAgent ? <Status tone="wait" lead="Waiting on the agent.">It revises when Rafa next connects.</Status>
        : leo && !s.roleOk ? <Status tone="you" lead="Waiting on you.">The color role is yours to decide. The variant is Ana's, after you.</Status>
          : !leo && s.roleOk ? <Status tone="you" lead="Waiting on you.">{day2 ? "Only Joga dark pressed changed since you looked." : "Leandro approved the role. The variant is yours."}</Status>
            : leo ? <Status tone="wait" lead="Waiting on Ana.">Your part is done.</Status>
              : <Status tone="wait" lead="Waiting on Leandro first.">You can already look and comment.</Status>;

  const owner = (by: string, ok: boolean, mine: boolean, approvedBy: string) =>
    <span className="pp-owner" data-t={!ok && mine ? "you" : undefined}>{ok ? `Approved by ${approvedBy}` : mine ? "Yours to decide" : `${by} decides`}</span>;

  const history: [string, string][] = [
    ["Tue 14:09", `${AGENT} proposed it, confirmed by Rafa.`],
    ["Tue 14:09", "Lint agent ran the checks."],
    ["Tue 14:09", "Gloo split it by who decides: the role to Leandro, the variant to Ana."],
  ];
  if (s.roleOk) history.push([day2 ? "Tue" : "Now", "Leandro approved the color role."]);
  if (s.asked) history.push([day2 ? "Tue" : "Now", "Ana asked for a change on Joga, dark."]);
  if (day2) history.push(["Wed 09:14", "The agent sent revision 2. Pressed in Joga dark is erro.400 now."]);
  if (s.variantOk) history.push([done ? "Wed 11:20" : "Now", "Ana approved the variant. Merged into the next release."]);
  if (done) history.push(["Thu 16:00", "Leandro released Roda 5.4.0."]);

  const switchTo: [string, () => void] = [`View as ${leo ? "Ana" : "Leandro"}`, () => setViewer(leo ? "ana" : "leandro")];
  const session: [string, () => void] = ["Open the agent session", () => go("/team/session")];
  const canvas: [string, () => void] = ["Open the variant in Canvas", () => go("/components/button/canvas/destructive")];
  const bar = done ? (
    <BottomBar text="Released in Roda 5.4.0. Nothing left to do here." more={[session, switchTo]}><Button size="sm" onClick={() => go("/releases/5.4.0")}>See Roda 5.4.0</Button></BottomBar>
  ) : isMerged ? (
    <BottomBar text="Merged. Nothing left to do here." more={[session, switchTo]} />
  ) : leo ? (
    <BottomBar text={s.roleOk ? "Your part is done. Ana decides the variant." : "Approving the role lets Ana decide the variant."}
      more={[["Edit the decision record", () => toast("Opens ddr-031, drafted by the agent, for you to edit")], session, canvas, switchTo]}>
      {!s.roleOk && <Button size="sm" onClick={() => toast("Request changes asks for a comment. The agent revises when Rafa next connects.")}>Request changes</Button>}
      <Button size="sm" variant="primary" disabled={s.roleOk} onClick={() => { update({ roleOk: true }); toast("Role approved. ddr-031 accepted."); }}>Approve the role</Button>
    </BottomBar>
  ) : (
    <BottomBar text={!s.roleOk ? "The variant waits for the role." : waitingOnAgent ? "Waiting for the agent to revise." : canApproveVariant(s) ? "Approving merges it into the next release." : "Ask the agent about Joga dark before approving."}
      more={[session, canvas, switchTo]}>
      {!waitingOnAgent && <Button size="sm" onClick={() => setAsk(true)}>Request changes</Button>}
      <Button size="sm" variant="primary" disabled={!canApproveVariant(s)} onClick={() => { update({ variantOk: true }); toast("Approved. Merged, ships Thursday in Roda 5.4.0."); }}>Approve the variant</Button>
    </BottomBar>
  );

  const send = () => { if (!draft.trim()) return; setComments([...comments, { who: leo ? "Leandro" : "Ana", text: draft.trim() }]); setDraft(""); };

  return (
    <Page narrow bar={bar}>
      <PageHead back={["Proposals", "/proposals"]} status={status} title="Add a Destructive Button"
        meta="Checkout team agent, with Rafa Lima, on Tuesday. A minor change to Button, which becomes 2.5.0."
        quote="Saved cards need a delete that reads as dangerous."
        quoteBy={<>Rafa confirmed this when the agent asked. <button type="button" className="clink" onClick={() => go("/team/session")}>See what the agent read and sent</button></>} />

      <Section title="What changes">
        <div>
          <div className="pp-chg">
            <div className="pp-chg-h"><b>1. A new color role, for danger</b><span className="pp-tok">action.danger</span>{owner("Leandro", s.roleOk, leo, "Leandro")}</div>
            <div className="pp-pair">{MODES.map((m) => {
              const d = danger("default", m, day2);
              return (
                <div key={m} className="pp-cell" data-mode={m} data-ds-theme="default">
                  {(["bg", "hover", "pressed", "fg"] as const).map((k) => <figure key={k}><i className="pp-swatch" style={{ background: cssVar(d[k]) }} /><figcaption>{{ bg: "Fill", hover: "Hover", pressed: "Pressed", fg: "Label" }[k]}</figcaption></figure>)}
                  <em>{m === "light" ? "Light" : "Dark"}</em>
                </div>
              );
            })}</div>
            <p className="cmuted csmall">A new role means every theme has to map it, so it comes with a decision record. The agent drafted one{leo ? ", yours to edit" : ""}.</p>
          </div>
          <div className="pp-chg">
            <div className="pp-chg-h"><b>2. A new variant, Destructive</b><span className="pp-tok">from Primary</span>{owner("Ana", s.variantOk, !leo, "Ana")}</div>
            <div className="pp-pair">{MODES.map((m) => {
              const d = danger("default", m, day2);
              return (
                <div key={m} className="pp-cell" data-mode={m} data-ds-theme="default">
                  {(["bg", "hover", "pressed"] as const).map((k) => <figure key={k}><span className="dbt" style={{ background: cssVar(d[k]), color: cssVar(d.fg) }}><Icon name="trash" size={14} />Delete</span><figcaption>{{ bg: "Default", hover: "Hover", pressed: "Pressed" }[k]}</figcaption></figure>)}
                  <em>{m === "light" ? "Light" : "Dark"}</em>
                </div>
              );
            })}</div>
            {waitingOnAgent && <Flag><b>Changes asked on Joga, dark.</b> {AGENT} hears about it the next time Rafa opens a session. Nobody pings the agent.{" "}
              <Button variant="quiet" size="xs" title="Prototype only: plays the story forward" onClick={() => { reach(4); toast("Wednesday 09:14. The agent read Ana's comment on connect and sent revision 2."); }}>Play next morning</Button></Flag>}
            {day2 && !s.variantOk && <Flag><b>Since {leo ? "Ana's" : "your"} review, 1 change.</b> Pressed in Joga dark, erro.300 to erro.400. Everything else renders the same.</Flag>}
            {!leo && s.roleOk && !s.asked && !day2 && <Flag><b>Look at Joga in dark.</b> Pressed is barely different from hover there.</Flag>}
            <MoreFold summary="Shown in Ginga. Joga and Rua">
              <DangerPreviews revised={day2} flag={s.asked && !s.variantOk} />
            </MoreFold>
          </div>
        </div>
      </Section>

      <Section title="How to use it" note="Written by the agent. People and agents read this on Button once it is merged.">
        <Rules>
          <RuleLine rule="Use it for an action that deletes something for good." why="Always with a confirm step first." />
          <RuleLine rule="Not for cancel, close or undo." why="Use Secondary." />
        </Rules>
      </Section>

      <Folds>
        <Fold summary="All 11 checks pass">
          <Rows>
            <Row label="Label contrast 4.5 to 1" mid="Lowest is 5.1, in dark" status="Pass" />
            <Row label="Tokens only" mid="The first try used a raw color and was blocked before anyone saw it" status="Pass" />
            <Row label="Destructive actions confirm first" mid="Declared on the variant, from its decision record" status="Pass" />
            <Row label="8 more" mid="Hover, focus, target size and naming, in every theme and mode" status="Pass" />
          </Rows>
        </Fold>
        <Fold summary={done ? "Checkout now uses Destructive in 3 places" : "Meanwhile, checkout uses Primary with a confirm step"}>
          <p>{done ? "The agent replaced the 3 marked places on Friday. iOS keeps Primary until it ships next week." : "The agent did not ship a red copy. It used what exists and marked 3 places to swap once this is released."}</p>
        </Fold>
        <Fold summary="Ships with Roda 5.4.0, once both parts are approved">
          <p>The role needs one approval from DesignOps. The variant needs one Button maintainer, after the role. The agent can reply and revise, never approve.</p>
        </Fold>
        <Fold summary={`History, ${history.length} events`}>
          <Rows>{history.map(([t, e], i) => <Row key={i} label={t} mid={e} />)}</Rows>
        </Fold>
      </Folds>

      <Section title="Comments">
        {comments.length > 0 && <div>{comments.map((c, i) => <p key={i} className="pp-cm"><b>{c.who}</b>{c.text}</p>)}</div>}
        <form className="pp-cform" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a comment. The agent reads it next time it connects." aria-label="Comment" />
          <Button size="sm" type="submit">Send</Button>
        </form>
      </Section>

      <Dialog open={ask} title="Request changes" onClose={() => setAsk(false)}>
        <div className="rq">
          <dl className="sum"><dt>On</dt><dd>Destructive, pressed, Joga dark</dd><dt>Goes to</dt><dd>{AGENT}, next time Rafa connects. Rafa sees it here.</dd></dl>
          <label className="f">Comment<textarea value={text} onChange={(e) => setText(e.target.value)} /></label>
          <footer className="sheet-f"><Button variant="quiet" onClick={() => setAsk(false)}>Cancel</Button>
            <Button variant="primary" disabled={!text.trim()} onClick={() => { update({ asked: true }); setAsk(false); setComments([...comments, { who: "Ana", text: text.trim() }]); toast("Changes asked, on Joga dark."); }}>Request changes</Button></footer>
        </div>
      </Dialog>
    </Page>
  );
}
