import { Button } from "../components/Button.tsx";
import { Icon, type IconName } from "../components/Icon.tsx";
import { Fold, Folds, Item, Items, Page, PageHead, Row, Rows, Section, Status } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { aboutRoda, changedSince, counts, issues, nextRelease } from "../data/system.ts";
import { go } from "../lib/router.ts";
import { useReleases } from "../review/useReleases.ts";
import { usePersisted } from "../lib/persist.ts";
import { waitingOnYou, type Entry } from "../review/inbox.ts";
import { useInbox } from "../review/useInbox.ts";
import { useReview } from "../review/useReview.ts";
import { canRemind, score } from "./logic.ts";
import { greeting, jobsFor, showsStart, type Job } from "../data/onboarding.ts";
import { askGloo } from "../shell/AskPanel.tsx";
import { openSearch } from "../shell/Shell.tsx";
import { AROUND_Q } from "../data/onboarding.ts";
import { useOnboard } from "./useOnboard.ts";
import "./system.css";
import "./account.css";

/** "Start here": three real first jobs by role. Each button does the job and marks it done. No tour. */
function StartHere({ jobs, onDone, onHide }: { jobs: Job[]; onDone: (j: Job) => void; onHide: () => void }) {
  const { st } = useOnboard();
  const doIt = (j: Job) => {
    onDone(j);
    if (j.to === "search") openSearch();
    else if (j.to.startsWith("ask:")) askGloo({ q: j.to.slice(4) });
    else go(j.to);
  };
  return (
    <Section title="Start here">
      <Rows>{jobs.map((j) => {
        const done = st.done.includes(j.id);
        const q = (t: string) => (done ? <span className="odone">{t}</span> : t);
        return <Row key={j.id} label={q(j.name)} mid={q(j.line)} status={done ? <span className="omark">Done</span> : <Button size="sm" className="ostart-b" onClick={() => doIt(j)}>{j.button}</Button>} />;
      })}</Rows>
      <div className="tjbtns">
        <Button variant="quiet" size="sm" leadingIcon={<Icon name="spark" />} onClick={() => askGloo({ q: AROUND_Q })}>Show me around</Button>
        <Button variant="quiet" size="sm" onClick={onHide}>Hide this</Button>
      </div>
    </Section>
  );
}

/** Overview answers one question: does Roda need me? */
export function OverviewPage() {
  const { nextRoute } = useReleases();
  const entries = useInbox();
  const { proposal, viewer } = useReview();
  const toast = useToast();
  const [reminded, setReminded] = usePersisted("reminded", false);
  const you = waitingOnYou(entries), yours = entries.filter((e) => e.group === "yours");
  const health = score(issues);
  const ob = useOnboard();
  const jobs = jobsFor(ob.who, you.length);
  const start = showsStart(ob.st, jobs);

  const tiles: [number, string, IconName, string, boolean?][] = [
    [counts.components, "components", "grid", "/components"], [counts.tokens, "tokens", "layers", "/foundations"],
    [counts.principles, "principles", "star", "/principles"], [counts.themes, "themes", "half", "/themes"], [health, "health", "pulse", "/health", health < 100],
  ];
  const open = (e: Entry) => (e.href ? go(e.href) : toast("Only the Button hover and Destructive Button proposals are built in this prototype"));
  const yourSub = (e: Entry) => e.id === "mine" ? `${e.object}. ${proposal.at === 0 ? "With Ana since Tuesday" : "Proposed today"}`
    : e.id === "confirm" ? `${e.object}. Last edited ${e.when}` : `${e.object}. ${e.when}`;

  return (
    <Page>
      <PageHead status={ob.guest ? undefined : you.length > 0
        ? <Status tone="you" lead={you.length === 1 ? "1 proposal is waiting for you." : `${you.length} proposals are waiting for you.`} />
        : <Status tone="wait" lead="Nothing needs you right now." />}
        title="Roda" meta={start ? greeting(ob.who) : "Ginga's design system, looked after by DesignOps. Version 5.2.0."} />
      {start && <StartHere jobs={jobs} onDone={(j) => ob.markDone(j.id, jobs.map((x) => x.id))} onHide={ob.hide} />}

      <div className="tiles" aria-label="Roda in numbers">
        {tiles.map(([n, l, icon, to, dot]) => (
          <button key={l} type="button" className="tile" data-wide={l === "health" || undefined} onClick={() => go(to)}>
            <b>{n}</b><span><Icon name={icon} size={14} />{l}{dot && <i className="tile-dot" title="Something to look at" />}</span>
          </button>
        ))}
      </div>

      {you.length > 0 && (
        <Section title="Waiting on you">
          <Items>{you.map((e) => <Item key={e.id} title={e.title} sub={`${e.object}, from ${e.from} ${e.when}`} status="Review" tone="you" onClick={() => open(e)} />)}</Items>
        </Section>
      )}

      {yours.length > 0 && (
        <Section title="Yours">
          <Items>{yours.map((e) => {
            const remind = e.id === "mine" && viewer === "leandro" && e.status === "Waiting on Ana" && canRemind(proposal.at, Date.now());
            return <Item key={e.id} title={<button type="button" className="cli-go" onClick={() => open(e)}>{e.title}</button>} sub={yourSub(e)}
              status={remind && reminded ? "Reminded just now" : e.status}
              action={remind && !reminded && <Button variant="secondary" size="sm" onClick={() => { setReminded(true); toast("Ana got a reminder"); }}>Remind Ana</Button>} />;
          })}</Items>
          <button type="button" className="clink-q" onClick={() => go("/proposals")}>All proposals</button>
        </Section>
      )}

      <Section title="Changed since Monday">
        <Items>{changedSince.map(([t, s, st]) => <Item key={t} title={t} sub={s} status={st} onClick={() => (t.startsWith("Menu") ? toast("Opens Menu 1.4.0") : go(nextRoute))} />)}</Items>
        <button type="button" className="clink-q" onClick={() => toast("Record comes later in the prototype")}>Everything that happened, in Record</button>
      </Section>

      <Folds>
        <Fold summary="The next release ships Thursday 4 Dec at 10:00, with 3 changes">
          <Rows>{nextRelease.map(([o, t, k]) => <Row key={o} label={o} mid={t} status={k} />)}</Rows>
          <button type="button" className="clink-q fold-link" onClick={() => go(nextRoute)}>Open Roda {nextRoute.slice(10)}</button>
        </Fold>
        <Fold summary="About Roda"><Rows>{aboutRoda.map(([l, m]) => <Row key={l} label={l} mid={m} />)}</Rows></Fold>
      </Folds>
    </Page>
  );
}
