import { useState } from "react";
import { useAgentView } from "../lib/agentView.ts";
import { Button } from "../components/Button.tsx";
import { DotNote, Group, Page, PageHead, Section } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { useToast } from "../components/Toast.tsx";
import { byYear, changesSince, findReleases, SHOWN, type Release } from "../data/releases.ts";
import { go } from "../lib/router.ts";
import { askGloo } from "../shell/AskPanel.tsx";
import { useReleases } from "./useReleases.ts";
import "../system/journeys.css";
import "./releases.css";

/** Releases: what changed in Roda, and when? Nobody creates a release here. It fills as proposals merge. */
export function ReleasesPage() {
  const toast = useToast();
  const { list, current, next } = useReleases();
  const [q, setQ] = useState("");
  const [agentView, setAgentView] = useAgentView();
  const [more, setMore] = useState<number[]>([]);
  const found = findReleases(list, q);
  const searching = q.trim() !== "";
  const open = (r: Release) => (r.route ? go(r.route) : toast(`The page of Roda ${r.version} is not built yet. Roda 5.3.0 and 5.4.0 have one.`));
  const row = (r: Release) => (
    <button key={r.version} type="button" className="crow" data-link data-note={r.note ? true : undefined} onClick={() => open(r)}>
      <span className="crow-l">Roda {r.version}</span>
      <span className="crow-m">{r.line}</span>
      <span className="crow-s rls">{r.note && <DotNote text={r.note} tone="warn" />}<span>{r.date}</span></span>
    </button>
  );
  const head = <PageHead title="Releases" meta={`What changed in Roda, and when. Roda is on version ${current}.`} agent />;

  if (agentView) return (
    <Page>
      {head}
      <div className="csec">
        <p className="cmuted csmall">What an agent gets when it asks what changed since the version it knows.</p>
        <pre className="cpre">{changesSince(list, "5.0.0", current, next ? `roda ${next.version}, ${next.when.replace(" at ", " ")}   # ${next.line.split(". ")[1].replace(" so far.", "")}, not released` : undefined)}</pre>
      </div>
    </Page>
  );

  return (
    <Page>
      {head}
      <Section title="Next">
        {next
          ? <div className="crows"><button type="button" className="crow" data-link onClick={() => go(next.route)}>
              <span className="crow-l">Roda {next.version}</span><span className="crow-m">{next.line}</span><span className="crow-s">{next.when}</span>
            </button></div>
          : <p className="cmuted">Nothing is merged yet. Roda ships on Thursdays at 10:00, when there is something to ship.</p>}
      </Section>
      <Section title="Released">
        <label className="cfind jfind rlfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a change" aria-label="Find a change" autoComplete="off" /></label>
        {found.length ? (
          <div className="rlyears" key={searching ? "q" : "all"}>
            {byYear(found).map((y, i) => {
              const all = searching || more.includes(y.year);
              const shown = all ? y.items : y.items.slice(0, SHOWN);
              const rest = searching ? 0 : y.count - shown.length;
              return (
                <Group key={y.year} title={String(y.year)} count={searching ? y.items.length : y.count} closed={!searching && i > 0}>
                  <div className="crows">{shown.map(row)}</div>
                  {rest > 0 && <button type="button" className="clink-q rlmore" onClick={() => (y.items.length > shown.length ? setMore([...more, y.year]) : toast("Older releases are not in the prototype"))}>{rest} more</button>}
                </Group>
              );
            })}
          </div>
        ) : (
          <div className="cempty">
            <p><b>No release mentions that.</b></p>
            <p className="cmuted">Ask Gloo if you are not sure of the words.</p>
            <div className="cempty-a"><Button size="sm" leadingIcon={<Icon name="spark" />} onClick={() => askGloo()}>Ask Gloo</Button></div>
          </div>
        )}
      </Section>
    </Page>
  );
}
