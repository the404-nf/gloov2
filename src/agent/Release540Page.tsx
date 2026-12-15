import { Button } from "../components/Button.tsx";
import { Flag, Fold, Folds, Page, PageHead, Row, Rows, RuleLine, Rules, Section, Status } from "../components/Calm.tsx";
import { go } from "../lib/router.ts";
import { useStory } from "./useStory.ts";
import "../review/proposal.css";

const AGENT_NOTES = `release: roda 5.4.0   # minor, from 5.3.0
added:
  - component.button variant destructive   # behind pattern/confirm
  - token.action.danger                    # role, all themes
lagging:
  - ios   # keep primary + confirm until next week`;

/** A released Roda version, read back: what is new, the one exception, the rest folded. */
export function Release540Page() {
  const { story } = useStory();
  if (story.step < 5) return (
    <Page narrow><PageHead back={["Releases", "/releases"]} title="Roda 5.4.0" meta="Not released yet. It ships once the Destructive Button is merged."
      actions={<Button size="sm" onClick={() => go("/proposals/p-142")}>Open the proposal</Button>} /></Page>
  );
  return (
    <Page narrow>
      <PageHead back={["Releases", "/releases"]} status={<Status tone="done" lead="Released.">Thursday 4 Dec at 16:00, by Leandro.</Status>} title="Roda 5.4.0"
        meta="A minor release, from 5.3.0. One variant and one color role added, nothing removed." />
      <Section title="What's new">
        <Rules>
          <RuleLine rule="Button has a Destructive variant." why={<>For deletes that can't be undone, always with a confirm step. From the Checkout team agent, with Rafa Lima, approved by Ana. <button type="button" className="clink" onClick={() => go("/proposals/p-142")}>Open the proposal</button></>} />
          <RuleLine rule="A new color role for danger." why="Mapped in every theme. Decided by Leandro, with a decision record." />
        </Rules>
        <Flag><b>iOS gets it next week.</b> Until then agents are told to keep Primary on iOS.</Flag>
      </Section>
      <Folds>
        <Fold summary="Went to 3 places, 1 still to come">
          <Rows>
            <Row label="Web, React" mid="@ginga/roda 5.4.0" status="Done" />
            <Row label="Agents" mid="MCP and llms.txt, from 16:00" status="Done" />
            <Row label="iOS, SwiftUI" mid="Ships next week" status="Waiting" tone="warn" />
          </Rows>
        </Fold>
        <Fold summary="3 places in checkout were updated by the agent on Friday">
          <p>They were marked as waiting for this release. The agent swapped them once it shipped, on web only.</p>
        </Fold>
        <Fold summary="What agents were told"><pre className="cpre">{AGENT_NOTES}</pre></Fold>
      </Folds>
    </Page>
  );
}
