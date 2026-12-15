import { useState } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { DdLabel, DotNote, Fold, Folds, Item, Items, Page, PageHead, Row, Rows, Section, Tag, Flag, type RowTone } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { useToast } from "../components/Toast.tsx";
import { onePrimary, principles, type Principle, type R3 } from "../data/system.ts";
import { go } from "../lib/router.ts";
import { ObjectPage } from "../pages/ObjectPage.tsx";
import "../pages/component-page.css";
import "./system.css";

/** Principles: sentences that hold for everything in Roda, in two groups, Always and Aim for. */
export function PrinciplesPage() {
  const toast = useToast();
  const open = (p: Principle) => (p.id === "one-primary" ? go("/principles/one-primary") : toast("Only “One primary action per view” is built in this prototype"));
  const list = (level: Principle["level"]) => (
    <div className="clist prins">{principles.filter((p) => p.level === level).map((p) => (
      <button key={p.id} type="button" onClick={() => open(p)}>
        <span className="prin-t"><b>{p.say}</b><small>{p.why}</small></span>
        {p.fromOrg && <Tag>From Ginga</Tag>}
        {p.exceptions && <DotNote text={`Overridden ${p.exceptions} times this month`} tone="warn" />}
      </button>
    ))}</div>
  );
  return (
    <Page>
      <PageHead title="Principles" meta="9 sentences that hold for everything in Roda."
        actions={<Button variant="primary" leadingIcon={<Icon name="plus" />} onClick={() => toast("A new principle under Always needs a decision record")}>Propose a principle</Button>} />
      <Section title="Always">{list("always")}</Section>
      <Section title="Aim for">{list("aim")}</Section>
      <Folds>
        <Fold summary="How principles are used"><p>People and agents get the principles before they make anything. Gloo checks every proposal against the ones under Always before it can ship. A person can allow an exception, with a reason, and it is recorded.</p></Fold>
        <Fold summary="Who decides"><p>DesignOps owns the principles. Anyone can propose a change, and so can an agent. A new principle under Always needs a decision record, because every component has to follow it. The ones marked &ldquo;From Ginga&rdquo; hold for every design infrastructure in the organisation. They are read here and changed at the organisation level.</p></Fold>
      </Folds>
    </Page>
  );
}

type Tab = "read" | "check" | "where" | "act";
const rows = (xs: R3[]) => <Rows>{xs.map(([l, m, st, warn]) => <Row key={l} label={l} mid={m} status={st} tone={warn ? "warn" as RowTone : undefined} />)}</Rows>;

/** One principle: the sentence, how it is checked, where it applies, and its exceptions. */
export function PrinciplePage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("read");
  const [agentView, setAgentView] = useAgentView();
  const [reviewing, setReviewing] = useState(false);
  const p = principles.find((x) => x.id === "one-primary")!;
  const to = (t: Tab) => { setTab(t); };
  const shot = (buttons: [string, boolean][], k: "do" | "dont") => (
    <div className="shot ddf" data-dd={k} data-mode="light"><span className="ln" data-w="60" /><span className="ln" data-w="40" />
      <div className="shot-b">{buttons.map(([l, pri]) => <span key={l} className="gb" data-p={pri || undefined}>{l}</span>)}</div></div>
  );
  const openComp = (c: string) => (c === "Button" ? go("/components/button") : toast(`Opens the ${c} page`));

  let body;
  if (agentView && tab === "read") body = <div className="csec"><p className="cmuted csmall">What an agent reads. The same source, with nothing left out.</p><pre className="cpre">{onePrimary.agent}</pre></div>;
  else if (tab === "read") body = (
    <div className="tabp">
      <Section title="In practice">
        <div className="dd">
          <figure>{shot([["Cancel", false], ["Pay now", true]], "do")}<figcaption><DdLabel k="do" />One filled button. The other action is quieter.</figcaption></figure>
          <figure>{shot([["Save card", true], ["Pay now", true]], "dont")}<figcaption><DdLabel k="dont" />Two filled buttons. The person has to stop and choose.</figcaption></figure>
        </div>
      </Section>
      <Section title="What counts as a view"><p className="cmuted maxp">A page, a dialog or a step in a flow. A dialog opened over a page is its own view, so it can have its own primary action.</p></Section>
      <Folds>
        <Fold summary="When an exception is fine"><p>A comparison where two choices carry the same weight, such as two plans side by side. Say why when you ask for it.</p></Fold>
        <Fold summary="Decision behind it"><p>A view has one primary action, decided on 13 October 2026. Checkout tested two filled buttons and people hesitated longer. <button type="button" className="clink" onClick={() => go("/decisions/one-primary")}>Open the decision</button></p></Fold>
      </Folds>
    </div>
  );
  else if (tab === "check") body = (
    <div className="tabp">
      <Section title="Before something is made"><p className="cmuted maxp">People see it on every component that follows it. Agents get it when they connect, and again with each of those components, always with the reason.</p></Section>
      <Section title="Before something ships"><Rows>{onePrimary.fails.map(([l, m]) => <Row key={m} label={l} mid={m} />)}</Rows></Section>
      <Section title="Exceptions"><p className="cmuted maxp">A person can let a proposal through, with a reason. Agents cannot. Each exception is recorded here, and three in a month raises it on Health.</p></Section>
    </div>
  );
  else if (tab === "where") body = (
    <div className="tabp">
      <Section title="Followed by"><Rows>{onePrimary.followedBy.map(([c, m]) => <Row key={c} label={c} mid={m} onClick={() => openComp(c)} />)}</Rows></Section>
      <Section title="Comes from"><Rows><Row label="Decision" mid="A view has one primary action" status="13 Oct" onClick={() => go("/decisions/one-primary")} /></Rows></Section>
      <Folds>
        <Fold summary="Also used in 4 checkout patterns">{rows(onePrimary.patterns)}</Fold>
        <Fold summary="The same in all 3 themes"><p>Themes change how Roda looks. They cannot change or switch off a principle.</p></Fold>
      </Folds>
    </div>
  );
  else body = (
    <div className="tabp">
      <Section title="Exceptions this month">
        <Items>{onePrimary.exceptions.map(([t, s]) => <Item key={t} title={t} sub={s} />)}</Items>
        <div className="acts">
          {reviewing ? <p className="csmall"><b>A review of the principle is open, with the 3 exceptions attached. It waits on you.</b></p>
            : <><Button size="sm" onClick={() => setReviewing(true)}>Review the principle</Button><span className="cmuted csmall">Opens a proposal with the 3 exceptions attached.</span></>}
        </div>
      </Section>
      <Folds><Fold summary="History, 3 events"><Rows>{onePrimary.history.map(([d, m]) => <Row key={d} label={d} mid={m} />)}</Rows></Fold></Folds>
    </div>
  );

  return (
    <ObjectPage back={["Principles", "/principles"]} title={p.say} purpose={p.why}
      meta={<>Always. Owned by DesignOps. <button type="button" className="clink" onClick={() => to("where")}>Followed by 6 components</button></>}
      flag={!agentView && <Flag>Overridden 3 times this month, all in Checkout. It may be out of date. <button type="button" className="clink" onClick={() => to("act")}>See the 3 exceptions</button></Flag>}
      agentView={agentView} setAgentView={setAgentView} onPropose={() => toast("Changing a principle under Always needs a decision record")}
      tabs={[{ value: "read", label: "Principle" }, { value: "check", label: "Checks" }, { value: "where", label: "Where it applies" }, { value: "act", label: "Activity" }]}
      tab={tab} setTab={setTab}>
      {body}
    </ObjectPage>
  );
}
