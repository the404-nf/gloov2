import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { Item, Items, Page, PageHead, Section } from "../components/Calm.tsx";
import { Tabs } from "../components/Tabs.tsx";
import { VersionBar, VersionCompare, VersionMenu, VersionRows } from "../components/Versions.tsx";
import { go } from "../lib/router.ts";
import { useVersionView, vname, type VersionSet } from "../lib/versions.ts";
import { useReleases } from "../review/useReleases.ts";
import "./object-page.css";

/** Roda's own versions, for an item without a number of its own. Nothing on such a page is recorded as changed
 *  between Roda versions, so an earlier version shows the same page, read only. */
function useRodaVersions(): VersionSet {
  const { list, current } = useReleases();
  const i = Math.max(0, list.findIndex((r) => r.version === current));
  const cur = list[i];
  return { own: false, current: { v: cur.version, date: cur.date, line: cur.line, changes: [] },
    earlier: list.slice(i + 1, i + 4).map((r) => ({ v: r.version, date: r.date, line: r.line, changes: [] })) };
}

/** The template every object page hangs on, calmer: what waits on you (only when something does),
 *  title, purpose and one muted line, tabs by question, the Agent view switch, and the version menu on the tabs row. */
export function ObjectPage<T extends string>({ back, flag, ask, title, purpose, meta, agentView, onPropose, action, tabs, tab, setTab, versions, ownHistory, ownAgent, sides, children }: {
  back?: [string, string]; flag?: ReactNode; ask?: ReactNode; title: ReactNode; purpose: string; meta: ReactNode; agentView: boolean; setAgentView: (b: boolean) => void; onPropose: () => void;
  /** Replaces Propose change, for a page that is not changed by proposal. */ action?: ReactNode;
  tabs: { value: T; label: string; dot?: boolean; count?: number }[]; tab: T; setTab: (t: T) => void; children: ReactNode;
  /** The item's versions. Left out: Roda's versions. null: the item has no versions (a person). */ versions?: VersionSet | null;
  /** The page lists its versions in its own History, with See and Compare. */ ownHistory?: boolean;
  /** The page's agent projection already carries its version line. */ ownAgent?: boolean;
  /** For compare, the other version and the current, side by side. */ sides?: (v: string) => [ReactNode, ReactNode] | null;
}) {
  // Agent view stays on across tabs. The agent projection lives on the first tab, so turning the switch on goes there.
  const was = useRef(agentView);
  useEffect(() => { if (agentView && !was.current) setTab(tabs[0].value); was.current = agentView; }, [agentView]); // eslint-disable-line react-hooks/exhaustive-deps
  const same = agentView && tab !== tabs[0].value;
  const roda = useRodaVersions();
  const set = versions === null ? null : versions ?? roda;
  const [vv, setVV] = useVersionView();
  const view = set && (vv.mode !== "next" || set.next) && (vv.mode === "cur" || vv.mode === "next" || set.earlier.some((e) => e.v === vv.v) || (vv.mode === "cmp" && vv.v === set.next?.v)) ? vv : { mode: "cur" as const };
  const live = view.mode === "cur";
  const act = tabs.find((t) => t.value === "act" || t.value === "activity")?.value;
  const all = () => {
    setVV({ mode: "cur" });
    if (act) setTab(act);
    setTimeout(() => document.getElementById("versions")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  // The muted line under the title says the version and its dates instead of the status.
  let line = meta;
  if (set && view.mode === "old") {
    const i = set.earlier.findIndex((e) => e.v === view.v);
    const until = i === 0 ? set.current.date : set.earlier[i - 1].date;
    line = `${set.own ? `Version ${view.v}` : vname(set, view.v)}, from ${set.earlier[i].date} to ${until}`;
  } else if (set && view.mode === "next") line = `Version ${set.next!.v}, not published yet`;
  const vline = set && view.mode !== "cur" && view.mode !== "cmp" ? (view.mode === "next" ? set.next!.v : view.v) : null;
  return (
    <Page>
      <PageHead back={back} status={live ? ask : undefined} title={title} purpose={purpose} meta={line} agent actions={live ? <>
        {action ?? <Button variant="primary" leadingIcon={<Icon name="pencil" />} onClick={onPropose}>Propose change</Button>}
      </> : undefined} />
      {set && <VersionBar set={set} view={view} onView={setVV} />}
      {live && flag}
      <div className="otabs" data-ver={set ? "" : undefined}><Tabs value={tab} tabs={tabs} onChange={setTab} />{set && <VersionMenu set={set} view={view} onView={setVV} onAll={all} />}</div>
      {same && <p className="cmuted csmall oagent-same">Nothing on this tab is different for agents. They read what you see here.</p>}
      {set && view.mode === "cmp" ? <VersionCompare set={set} v={view.v} left={sides?.(view.v)?.[0]} right={sides?.(view.v)?.[1]} /> : (
        <div className="ovbody" data-frozen={live ? undefined : ""}>
          {set && view.mode === "next" && tab === tabs[0].value && !agentView && (
            <Section title="What changes in this version"><Items>{(set.next!.changes ?? []).map(([label, , after]) => <Item key={label} title={label} sub={after} />)}</Items>
              <p className="cmuted csmall">Proposals still in progress are not part of it. They stay in Activity.</p></Section>
          )}
          {vline && agentView && !ownAgent && tab === tabs[0].value && <pre className="cpre vagent-v">{`version: ${set!.own ? vline : `roda@${vline}`}`}</pre>}
          {children}
          {set && !ownHistory && tab === act && live && <Section title="Versions" id="versions"><VersionRows set={set} onView={setVV} /></Section>}
        </div>
      )}
      {(tab === "act" || tab === "activity") && <p className="orec"><button type="button" className="clink-q" onClick={() => go("/record")}>Open the record</button></p>}
    </Page>
  );
}
