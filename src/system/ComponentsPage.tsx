import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { DotNote, Fold, Folds, Group, Groups, Page, PageHead } from "../components/Calm.tsx";
import { Icon } from "../components/Icon.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { componentGroups, type Comp, type Drawing } from "../data/system.ts";
import { rodaRoute } from "../data/roda.ts";
import { themes, type ThemeId } from "../data/elos.ts";
import { go } from "../lib/router.ts";
import { usePersisted } from "../lib/persist.ts";
import { useInbox } from "../review/useInbox.ts";
import { findComponents } from "./logic.ts";
import "./system.css";

/** A schematic gray drawing of a component: calm, readable at a glance, the same in every theme. */
function Draw({ d }: { d: Drawing[] }) {
  return <>{d.map((n, i) => <i key={i} className={n.c.split(" ").map((c) => "tk-" + c).join(" ")} style={n.s}>{n.k && <Draw d={n.k} />}</i>)}</>;
}

/** Components: which component do I need? Search, then every component in six groups. Silence means stable. */
export function ComponentsPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [view, setView] = usePersisted<"grid" | "list">("componentsView", "grid");
  const forYou = useInbox().filter((e) => e.object === "Button" && e.group === "you").length;
  const groups = findComponents(componentGroups, q);
  // Thumbnails are the client's: drawn in the current Roda theme.
  const [stored] = usePersisted<ThemeId>("theme", "default");
  const theme = themes.some((t) => t.id === stored) ? stored : "default";

  const say = (c: Comp): ["you" | "warn", string] | null =>
    c.name === "Button" && forYou > 0 ? ["you", forYou === 1 ? "1 proposal waits on you" : `${forYou} proposals wait on you`]
      : c.name === "Toast" ? ["warn", "Not used in 90 days"] : c.name === "Tooltip" ? ["warn", "Deprecated"] : null;
  const open = (c: Comp) => {
    const r = rodaRoute(c.name);
    if (r) go(r); else toast(`${c.name} has a name and one line in this prototype`);
  };

  return (
    <Page>
      <PageHead title="Components" meta="43 components in Roda."
        actions={<Button variant="primary" leadingIcon={<Icon name="plus" />} onClick={() => go("/components/new")}>Propose a component</Button>} />
      <div className="csec">
        <div className="ctools">
          <label className="cfind"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a component" aria-label="Find a component" autoComplete="off" /></label>
          <Segmented label="View" value={view} options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} onChange={setView} />
        </div>
        {groups.length > 0 ? (
          <Groups key={q.trim() ? "q" : "all"}>
            {groups.map((g) => (
              <Group key={g.title} title={g.title} count={g.items.length}>
                <div className="comps" data-view={view}>{g.items.map((c) => {
                  const s = say(c);
                  return (
                    <button key={c.name} type="button" className="comp" onClick={() => open(c)}>
                      <span className="tk" data-ds-theme={theme} data-mode="light"><span className="ti">{c.d.length ? <Draw d={c.d} /> : <Icon name="spark" size={28} />}</span></span>
                      <span className="comp-t"><b>{c.name}</b><small>{c.sub}</small></span>
                      {s && (view === "list" ? <DotNote text={s[1]} tone={s[0]} /> : <span className="comp-s" data-t={s[0]}><i /><em>{s[1]}</em></span>)}
                    </button>
                  );
                })}</div>
              </Group>
            ))}
          </Groups>
        ) : (
          <div className="cempty">
            <h3 className="csec-h">No component matches &ldquo;{q.trim()}&rdquo;</h3>
            <p className="cmuted">It may have another name here. Ask Gloo what to use, or propose it as a new component.</p>
            <div className="cempty-a"><Button size="sm" onClick={() => go("/components/new")}>Propose a component</Button>
              <Button variant="quiet" size="sm" onClick={() => toast("Ask Gloo opens with your search")}>Ask Gloo what to use</Button></div>
          </div>
        )}
      </div>
      <Folds>
        <Fold summary="Need something that is not here?">
          <p>A variant of a component that exists, such as a destructive Button, is a proposal on that component. A new component is a full proposal, because it needs its rules, its guidelines and a version for every channel.</p>
          <div className="acts"><Button size="sm" onClick={() => go("/components/button/canvas")}>Propose a variant</Button><Button size="sm" onClick={() => go("/components/new")}>Propose a component</Button></div>
        </Fold>
      </Folds>
    </Page>
  );
}
