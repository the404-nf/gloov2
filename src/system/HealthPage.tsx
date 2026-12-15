import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { Fold, Folds, Page, PageHead, Row, Rows, Section, type RowTone } from "../components/Calm.tsx";
import { areas, byComponent, healthHistory, issues, type R3 } from "../data/system.ts";
import { usePersisted } from "../lib/persist.ts";
import { healthBar, score } from "./logic.ts";
import "./system.css";

const rows = (xs: R3[]) => <Rows>{xs.map(([l, m, st, warn]) => <Row key={l} label={l} mid={m} status={st} tone={warn ? "warn" as RowTone : undefined} />)}</Rows>;

/** Health answers one question: what keeps Roda from 100? Every fix opens a proposal, a person reviews it. */
export function HealthPage() {
  const [acted, setActed] = usePersisted<number[]>("healthActed", []);
  const [copied, setCopied] = useState(false);
  const n = score(issues);
  const bar = healthBar(issues, acted);
  const share = () => { navigator.clipboard?.writeText(location.href).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); };

  return (
    <Page>
      <PageHead title="Health" meta={`Roda is in good shape. ${issues.length} things keep it from 100.`} />
      <div className="score">
        <div className="score-n"><b>{n}</b><span>of 100</span><Button variant="secondary" size="sm" onClick={share}>{copied ? "Report link copied" : "Share report"}</Button></div>
        <div className="hbar" role="img" aria-label={`${n} of 100. ${issues.length} things take ${100 - n} points.`}>
          {bar.map((s, i) => <i key={i} data-k={s.kind} style={{ flex: s.flex }} title={s.title} />)}
        </div>
        <p className="cmuted csmall">Up from 89 a month ago. Checked last night.</p>
      </div>

      <Section title="What keeps it from 100">
        <div className="issues">{issues.map((x, i) => (
          <div key={i} className="issue">
            <span className="pts">{"−"}{x.pts}</span>
            <span className="issue-t"><b>{x.title}</b><small>{x.why}</small>{acted.includes(i) && <small className="issue-r">{x.result}</small>}</span>
            {!acted.includes(i) && <Button variant="secondary" size="sm" onClick={() => setActed([...acted, i])}>{x.action}</Button>}
          </div>
        ))}</div>
      </Section>

      <Section title="Area by area">
        <Folds>{areas.map((a) => <Fold key={a.summary} summary={a.summary}>{a.rows.length ? rows(a.rows) : <p>{a.note}</p>}</Fold>)}</Folds>
      </Section>

      <Section title="Behind the number">
        <Folds>
          <Fold summary="By component">{rows(byComponent)}</Fold>
          <Fold summary="How the number is counted"><p>Gloo starts at 100 and takes points away for each thing that needs a look, in five areas: up to date, in sync, rules, use and documentation. Something that breaks a product costs more than something untidy. Gloo checks every night and after every release.</p></Fold>
          <Fold summary="A month ago it was 89">{rows(healthHistory)}</Fold>
        </Folds>
      </Section>
    </Page>
  );
}
