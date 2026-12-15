import { pointsTo } from "../lib/tokens.ts";
import { cmpVer, useVersionView, type NextVer, type Ver, type VersionSet } from "../lib/versions.ts";
import { buttonItem, nextReleaseOf, type Proposal, type Review } from "../review/store.ts";
import { useAgentView } from "../lib/agentView.ts";
import { go } from "../lib/router.ts";
import { useEffect, useState, type ReactNode } from "react";
import { ObjectPage } from "./ObjectPage.tsx";
import { VersionRows } from "../components/Versions.tsx";
import { Stage, type StageState } from "./Stage.tsx";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { Ask, Flag, Row, Rows, RuleLine, Rules, Section } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { button, themes, type ThemeId } from "../data/elos.ts";
import { useReview } from "../review/useReview.ts";
import { useStory } from "../agent/useStory.ts";
import { useInbox } from "../review/useInbox.ts";
import type { Entry } from "../review/inbox.ts";
import { CodeTab, RelationsTab } from "../system/ObjectTabs.tsx";
import { buttonCode, buttonRel } from "../data/decisions.ts";
import { themeLine } from "../system/objectData.ts";
import { openDecisionsAbout } from "../system/DecisionsPages.tsx";
import "../agent/agent.css";
import { BUTTON_EXAMPLES, DoDont } from "./buttonExamples.tsx";
import "./component-page.css";

/** A focused view (Canvas, the guidelines editor) can ask for a tab to open when the page comes back. */
const TAB_KEY = "gloo-prototype:button-tab";
export const returnToTab = (t: string) => { try { sessionStorage.setItem(TAB_KEY, t); } catch { /* private mode */ } };
const takeTab = () => { try { return sessionStorage.getItem(TAB_KEY); } catch { return null; } };
const clearTab = () => { try { sessionStorage.removeItem(TAB_KEY); } catch { /* private mode */ } };
type Tab = "use" | "guidelines" | "specs" | "code" | "rel" | "activity";
const DECIDED: Record<string, string> = { "btn.one-primary": "one-primary", "btn.icon-name": "icon-name", "btn.focus-ring": "focus-blue" };

/** Button's versions, from its History. 2.3.0 moved the focus ring to Info blue and added its rule, 2.2.0 added the
 *  icon-only rule, 2.1.0 took the corner from the theme, 2.0.0 split Ghost from Secondary. */
const EARLIER: Ver[] = [
  { v: "2.2.0", date: "14 Nov", line: "Icon-only buttons need a name", changes: [["Guidelines", "3 rules", "4 rules, new: icon-only buttons need a name"]] },
  { v: "2.1.0", date: "2 Nov", line: "Corner radius from 6 to the theme's, from Figma", changes: [["Corner", "6 pixels", "radius.md, set by each theme"]] },
  { v: "2.0.0", date: "9 Oct", line: "Ghost and Secondary split. Breaks version 1", changes: [["Variants", "Primary and Secondary", "Primary, Secondary and Ghost"]] },
];
const V230: Ver = { v: "2.3.0", date: "18 Nov", line: "Focus ring moves to Info blue", changes: [["Focus ring", "focus.ring, ink", "focus.ring, Info blue"], ["Guidelines", "4 rules", "5 rules, new: never hide the focus ring"]] };
function buttonVersions(r: Review, p: Proposal): VersionSet {
  const item = buttonItem(p);
  if (r.released && r.approved) return { own: true, current: { v: item.ver, date: "Today", line: p.name, changes: [[p.name, "Not yet", `Since ${item.ver}`]] }, earlier: [V230, ...EARLIER.slice(0, 2)] };
  const next: NextVer | undefined = r.approved ? { v: item.ver, date: "Thursday", line: p.name, into: nextReleaseOf(p, r).v, when: "Thursday at 10:00", changes: [[p.name, `Not in 2.3.0`, `Approved by ${item.approvedBy}`]] } : undefined;
  return { own: true, current: V230, next, earlier: EARLIER };
}
/** What a version of Button had, for the pieces that differ between versions. */
const featuresAt = (v: string) => ({ ink: cmpVer(v, "2.3.0") < 0, focusRule: cmpVer(v, "2.3.0") >= 0, iconRule: cmpVer(v, "2.2.0") >= 0, corner6: cmpVer(v, "2.1.0") < 0 });
type Feats = ReturnType<typeof featuresAt>;

const PROPS: Record<string, string> = {
  variant: "primary, secondary or ghost", size: "xs, sm, md or lg", label: "text, starts with a verb",
  icon: "any icon, needs a name when alone", loading: "on or off", disabled: "on or off",
};
const plainDefault = (d: string) => (d === "false" ? "off" : d);

export function ComponentPage({ theme }: { theme: ThemeId }) {
  const [tab, setTab] = useState<Tab>(() => (takeTab() as Tab | null) ?? "use");
  useEffect(clearTab, []);
  const [agentView, setAgentView] = useAgentView();
  const [stage, setStage] = useState<StageState>({ mode: "light", variation: "none", simulate: "none", channel: "web" });
  const toast = useToast();
  const { review: r, viewer, proposal } = useReview();
  const { story } = useStory();
  const entries = useInbox().filter((e) => e.object === "Button");
  const forYou = entries.filter((e) => e.group === "you");
  const others = entries.filter((e) => e.group !== "you");
  const released = r.released && r.approved;
  const versions = buttonVersions(r, proposal);
  const [vv, setVV] = useVersionView();
  const shown = vv.mode === "old" && versions.earlier.some((e) => e.v === vv.v) ? vv.v : vv.mode === "next" && versions.next ? versions.next.v : versions.current.v;
  const f = featuresAt(shown);
  const isCur = shown === versions.current.v;
  const who = (e: Entry) => `${e.from === "Leandro" && viewer === "leandro" ? "You" : e.from}, ${e.when}`;

  const ask = forYou.length > 0 && (
    <Ask action={<Button size="sm" onClick={() => go(forYou[0].href ?? "/proposals")}>Review</Button>}>
      {forYou.length === 1 ? "1 proposal on Button is waiting for you." : `${forYou.length} proposals on Button are waiting for you.`}{" "}
      <span>{forYou.map((e) => `${e.title}, from ${e.from}.`).join(" ")}</span>
    </Ask>
  );

  const meta = <>Stable, version {released ? "2.4.0" : "2.3.0"}, <button type="button" className="clink" onClick={() => { setTab("rel"); }}>used in 14 places</button></>;

  let body;
  if (agentView && tab === "use") {
    const text = agentText(theme, stage, entries.length, shown, isCur, f);
    body = (
      <div className="csec">
        {story.step >= 1 && <p className="readby"><Icon name="eye" /><span>Read by 4 agents today. Last: <b>Checkout team agent</b>, {story.step >= 5 ? "Fri 10:02" : story.step === 4 ? "Wed 09:14" : "Tue 14:03"}</span></p>}
        <div className="proj-head"><span className="cmuted csmall">Exactly what an agent receives for this page. Same source as what you read, so the two cannot drift.</span>
          <Button variant="quiet" size="sm" onClick={() => { navigator.clipboard?.writeText(text); toast("Copied"); }}>Copy</Button></div>
        <pre className="cpre">{text}</pre>
      </div>
    );
  } else if (tab === "use") {
    body = (
      <div className="tabp">
        <div className={f.ink ? "ver-ink" : undefined}><Stage theme={theme} state={stage} setState={setStage} /></div>
        <Section title="Always">
          <Rules>{rulesAt(f).filter((x) => x.level === "must").map((x) => <RuleLine key={x.id} rule={x.rule} why={x.why} decision={DECIDED[x.id]} />)}</Rules>
        </Section>
        <button type="button" className="clink-q" onClick={() => setTab("guidelines")}>All guidelines, with examples</button>
      </div>
    );
  } else if (tab === "guidelines") {
    body = <Guidelines theme={theme} f={f} />;
  } else if (tab === "specs") {
    body = (
      <div className="tabp">
        <Section title="Props">
          <Rows>{button.props.map(([p, , d]) => <Row key={p} label={<span className="cmono">{p}</span>} mid={PROPS[p]} status={plainDefault(d)} />)}</Rows>
        </Section>
        <Section title="Shape">
          <Rows>
            <Row label="Corner" mid={f.corner6 ? "6 pixels in every theme" : <><span className="cmono">radius.md</span>, 4 pixels in Ginga, 0 in Ginga Joga, 14 in Ginga Rua</>} status={<button type="button" className="clink" onClick={() => go("/decisions/corner-theme")}>Why</button>} />
            <Row label="Height" mid={<><span className="cmono">control.md</span>, 40 pixels at size md</>} />
            <Row label="Focus ring" mid={<><span className="cmono">focus.ring</span>, {f.ink ? "ink" : "Info blue"}</>} status={<button type="button" className="clink" onClick={() => go("/decisions/focus-blue")}>Why</button>} />
          </Rows>
        </Section>
        <Section title="Channels">
          <Rows>{button.channels.map(([c, i, , tone]) => <Row key={c} label={c} mid={i} status={tone === "warning" ? "1 version behind" : undefined} tone={tone === "warning" ? "warn" : undefined} />)}</Rows>
        </Section>
      </div>
    );
  } else if (tab === "code") {
    body = <CodeTab name="Button" code={buttonCode} />;
  } else if (tab === "rel") {
    body = <RelationsTab name="Button" rel={buttonRel} about="Button"
      center={<div data-mode="light" data-ds-theme={theme}><Button variant="primary" tabIndex={-1}>Button</Button></div>}
      numbers={[[11, "things Button uses"], [14, "places that use Button"], [5, "rules and decisions behind it"]]}
      card={(n, uses) => uses ? [["Button variants", n.variants], n.kind === "tok" ? ["Themes", themeLine(n.route?.split("/color/")[1])] : ["Channels", n.more]]
        : [["Variants it uses", n.variants], ["Channels", n.more], ["Times", String(n.times ?? 1)]]} />;
  } else {
    body = (
      <div className="tabp">
        {forYou.length > 0 && (
          <Section title="Waiting on you">
            <Rows>{forYou.map((e) => <Row key={e.id} label={e.title} mid={who(e)} status="Review" tone="you" onClick={() => go(e.href ?? "/proposals")} />)}</Rows>
          </Section>
        )}
        <Section title="In progress" note={forYou.length === 0 ? "Nothing is waiting on you." : undefined}>
          <Rows>{others.map((e) => <Row key={e.id} label={e.title} mid={who(e)} status={e.status} tone={e.tone === "warn" ? "warn" : undefined}
            onClick={e.href ? () => go(e.href!) : () => toast("Only the Button hover and Destructive Button proposals are built in this prototype")} />)}</Rows>
        </Section>
        <Section title="History" id="versions"><VersionRows set={versions} onView={setVV} /></Section>
        <button type="button" className="clink-q" onClick={() => openDecisionsAbout("Button")}>All decisions about Button</button>
      </div>
    );
  }

  return (
    <ObjectPage back={["Components", "/components"]} ask={ask} title={button.name}
      flag={!agentView && <Flag>Takes 6 points from Roda health. iOS is 1 release behind, and 1 rule is overridden often. <button type="button" className="clink" onClick={() => go("/health")}>See in Health</button></Flag>} purpose="Triggers an action in place." meta={meta}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => go("/components/button/canvas")}
      versions={versions} ownHistory ownAgent sides={(v) => [focusShot(theme, featuresAt(v).ink), focusShot(theme, featuresAt(versions.current.v).ink)]}
      tabs={[{ value: "use", label: "Use" }, { value: "guidelines", label: "Guidelines" }, { value: "specs", label: "Specs" }, { value: "code", label: "Code" }, { value: "rel", label: "Relationships" }, { value: "activity", label: "Activity", dot: forYou.length > 0 }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}

/** One primary button in focus, for compare: the focus ring is what tells versions apart at a glance. */
const focusShot = (theme: ThemeId, ink: boolean) => (
  <div className="cv vshot" data-ink={ink || undefined} data-mode="light" data-ds-theme={theme}><Button variant="primary" previewState="focus" tabIndex={-1}>Add to bag</Button></div>
);
const rulesAt = (f: Feats) => button.rules.filter((x) => (x.id !== "btn.focus-ring" || f.focusRule) && (x.id !== "btn.icon-name" || f.iconRule));

function Guidelines({ theme, f }: { theme: ThemeId; f: Feats }) {
  const rule = (id: string) => button.rules.find((x) => x.id === id)!;
  const line = (id: string, children?: ReactNode) => <RuleLine key={id} rule={rule(id).rule} why={rule(id).why} decision={DECIDED[id]}>{children}</RuleLine>;
  return (
    <div className="tabp">
      <div className="gl-top"><Button size="sm" onClick={() => go("/components/button/guidelines/edit")}>Edit guidelines</Button></div>
      <div className="two">
        <Section title="Use it when"><p className="cmuted">A person starts an action on the view they are on: save, publish, add, confirm.</p></Section>
        <Section title="Use something else when"><p className="cmuted">The click takes the person to another page. That is a link, even if it looks important.</p>
          <p className="cmuted">Something gets deleted. Button has no danger variant: use a Dialog that names what is deleted. <button type="button" className="clink-q crule-d" onClick={() => go("/decisions/no-danger")}>Decision</button></p></Section>
      </div>
      <Section title="Always">
        <Rules>
          {line("btn.one-primary", <DoDont ex={BUTTON_EXAMPLES["btn.one-primary"]} theme={theme} />)}
          {f.iconRule && line("btn.icon-name")}
          {f.focusRule && line("btn.focus-ring")}
        </Rules>
      </Section>
      <Section title="Recommended">
        <Rules>{line("btn.verb-label", <DoDont ex={BUTTON_EXAMPLES["btn.verb-label"]} theme={theme} />)}</Rules>
      </Section>
      <Section title="Optional"><Rules>{line("btn.ghost-toolbar")}</Rules></Section>
      <Section title="Accessibility">
        <p className="acc">Reachable by keyboard and activated with Enter or Space. The focus ring is always visible. A loading button keeps its width and announces that it is busy. Label and background keep at least 4.5 to 1 contrast in every theme and mode.</p>
      </Section>
    </div>
  );
}

const CORNER: Record<ThemeId, number> = { default: 4, joga: 0, rua: 14 };
const impl = { web: "web/react", ios: "ios/swiftui", slack: "slack/block-kit", chat: "chat/text" };

function agentText(theme: ThemeId, s: StageState, open: number, version: string, current: boolean, f: Feats) {
  const t = themes.find((x) => x.id === theme)!;
  const must = rulesAt(f).filter((r) => r.level === "must"), should = rulesAt(f).filter((r) => r.level === "should");
  const rule = (r: (typeof button.rules)[number]) => `  - id: ${r.id}\n    rule: ${r.rule}\n    why: ${r.why}`;
  return `# served by MCP: gloo_get("button", ${current ? "" : `version="${version}", `}theme="${theme}", mode="${s.mode}", channel="${s.channel}")
id: component.button
type: component
version: ${version}${current ? "" : "   # asked for this version, not the current"}
purpose: Triggers an action in place.
use_when: a person starts an action on this view
avoid_when: navigating to another page   # use link

must:
${must.map(rule).join("\n")}
should:
${should.map(rule).join("\n")}

props:
  variant: primary | secondary | ghost   # default secondary
  size: xs | sm | md | lg                # default md
  icon: icon.* optional
  loading: boolean

tokens:   # resolved for ${t.name}, ${s.mode}
  primary.background: action.primary.bg = ${pointsTo("color.action.primary.background", s.mode, theme)}
  radius: ${f.corner6 ? "6" : `radius.md = ${CORNER[theme]}`}
  padding.inline: space.3 = 12
  height: control.md = 40
  focus.ring: ${f.ink ? "ink" : "info.500"}
  label: type.label = DM Sans 600 13/16

implementation: ${impl[s.channel]}
open_proposals: ${open}   # read-only for you until merged`;
}
