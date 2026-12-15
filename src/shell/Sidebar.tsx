import { useEffect, useRef, useState } from "react";
import { usePersisted } from "../lib/persist.ts";
import { Icon } from "../components/Icon.tsx";
import { Avatar } from "../components/Avatar.tsx";
import { Button } from "../components/Button.tsx";
import { MenuItem, MenuLabel, MenuSep, Popover } from "../components/Popover.tsx";
import { nav, people, themes, type NavItem, type ThemeId } from "../data/elos.ts";
import { OrgSwitcher } from "./OrgSwitcher.tsx";
import { go } from "../lib/router.ts";
import { resetPrototype } from "../lib/persist.ts";
import { GlooLogo } from "../components/GlooLogo.tsx";
import { useToast } from "../components/Toast.tsx";

import { useReview } from "../review/useReview.ts";
import { useInbox } from "../review/useInbox.ts";
import { waitingOnYou } from "../review/inbox.ts";

export function Sidebar({ onSearch, route, theme, setTheme, appearance, setAppearance }: {
  onSearch: () => void; route: string; theme: ThemeId; setTheme: (t: ThemeId) => void; appearance: "light" | "dark"; setAppearance: (a: "light" | "dark") => void;
}) {
  const { viewer } = useReview();
  const waiting = waitingOnYou(useInbox()).length;
  const [opened, setOpened] = usePersisted<Record<string, boolean>>("navOpen", { "/components": true });
  /** A tree is open when the person opened it, or, until they choose, when the page is inside it. */
  const isOpen = (r: string) => opened[r] ?? route.startsWith(r + "/");
  /** Being on a section's list, or inside it, opens that section in the tree, however you got there.
   *  Its name toggles it only when you are already on its list; the chevron always toggles. */
  const here = [...parents].find((r) => route === r || route.startsWith(r + "/"));
  useEffect(() => { if (here && !opened[here]) setOpened((o) => ({ ...o, [here]: true })); }, [route]); // eslint-disable-line react-hooks/exhaustive-deps
  const [menu, setMenu] = useState<"theme" | null>(null);
  const toast = useToast();
  const t = themes.find((x) => x.id === theme)!;
  const close = () => setMenu(null);
  const themeBtn = useRef<HTMLButtonElement>(null);
  /** The theme picker sits in the tree, which scrolls, so its menu is fixed under the button and closes when the tree scrolls. */
  const themePicker = (
    <div className="rel nav-theme" key="theme">
      <button ref={themeBtn} className="theme" aria-haspopup="menu" aria-expanded={menu === "theme"} onClick={() => setMenu(menu === "theme" ? null : "theme")}>
        <span className="sw" style={{ background: t.swatch }} /><span className="theme-l">Theme</span><b>{t.name}</b><Icon name="down" />
      </button>
      <Popover open={menu === "theme"} onClose={close} align="stretch" at={menu === "theme" ? themeBtn.current?.getBoundingClientRect() : null}>
        <MenuLabel>Theme for Roda</MenuLabel>
        {themes.map((x) => (
          <MenuItem key={x.id} selected={x.id === theme} meta={x.id === "default" ? "base" : "theme"} onSelect={() => { setTheme(x.id); close(); }}>
            <span className="sw" style={{ background: x.swatch }} />{x.name}
          </MenuItem>
        ))}
        <MenuSep /><MenuItem onSelect={() => { close(); go("/themes"); }}><Icon name="half" />Manage themes</MenuItem>
      </Popover>
    </div>
  );
  return (
    <aside className="side">
      <div className="side-top">
        <a className="side-logo" href="#/org" aria-label="Gloo"><GlooLogo size="sidebar" /></a>
        <OrgSwitcher here="roda" />
        <button className="search" onClick={onSearch}><Icon name="search" />Search or ask<span className="kbd">⌘K</span></button>
      </div>
      <nav className="nav" aria-label="Design infrastructure" onScroll={menu ? close : undefined}>
        {grouped.map((n, i) => {
          if (n.kind === "group") return n.label === "Design system" ? [<div key={i} className="nav-grp">{n.label}</div>, themePicker] : <div key={i} className="nav-grp">{n.label}</div>;
          if (n.kind === "kids") return isOpen(n.parent) ? <div key={i} className="nav-kids">{n.items.map((k) => <a key={k.route} href={"#" + k.route} aria-current={route === k.route ? "page" : undefined}>{k.label}</a>)}</div> : null;
          const on = route === n.route || (["/proposals", "/releases", "/integrations", "/principles", "/foundations", "/team", "/themes", "/decisions", "/journeys", "/business", "/brand", "/ai-assets", "/patterns"].includes(n.route) && route.startsWith(n.route + "/"));
          const kids = parents.has(n.route), open = kids && isOpen(n.route);
          const tw = kids ? <button type="button" className="nav-tw" aria-expanded={open} aria-label={`${open ? "Collapse" : "Expand"} ${n.label}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpened({ ...opened, [n.route]: !open }); }}><Icon name="chev" size={12} /></button>
            : n.tree ? <span className="nav-tw"><Icon name="chev" size={12} /></span> : <span className="nav-tw" />;
          return (
            <a key={i} href={"#" + n.route} aria-current={on ? "page" : undefined} onClick={kids ? () => setOpened({ ...opened, [n.route]: route === n.route ? !open : true }) : undefined}>
              {tw}<Icon name={n.icon} />{n.label}
              {n.needsYou !== undefined && waiting > 0 && <span className="nav-end nav-n" aria-label={`${waiting} waiting on you`}>{waiting}</span>}
            </a>
          );
        })}
      </nav>
      <div className="side-foot">
        <a className="foot-link" href="#/structure"><Icon name="list" />Structure<span className="t-code foot-meta">llms.txt</span></a>
        <a className="foot-link" href="#/settings"><Icon name="gear" />Settings</a>
        <button className="foot-link" onClick={resetPrototype}><Icon name="close" />Reset prototype</button>
        <div className="me">
          <a className="me-a" href="#/account" title="Your account"><Avatar person={viewer === "ana" ? people.ana : people.leandro} />{viewer === "ana" ? "Ana" : "Leandro"}<span className="me-role muted t-caption">{viewer === "ana" ? "Maintainer" : "DesignOps"}</span></a>
          <Button variant="quiet" size="xs" aria-label={appearance === "dark" ? "Switch to light" : "Switch to dark"} title={appearance === "dark" ? "Switch to light" : "Switch to dark"}
            leadingIcon={<Icon name={appearance === "dark" ? "sun" : "moon"} />} onClick={() => setAppearance(appearance === "dark" ? "light" : "dark")} />
        </div>
      </div>
    </aside>
  );
}

type Kid = { label: string; route: string };
type Grouped = Exclude<NavItem, { kind: "sub" }> | { kind: "kids"; parent: string; items: Kid[] };
/** Consecutive sub pages become one block on a guide line under the link above them. Only the chevron opens and closes it. */
function groupNav(): Grouped[] {
  const out: Grouped[] = [];
  for (const n of nav) {
    if (n.kind !== "sub") { out.push(n); continue; }
    const last = out[out.length - 1];
    if (last?.kind === "kids") last.items.push(n);
    else if (last?.kind === "link") out.push({ kind: "kids", parent: last.route, items: [n] });
  }
  return out;
}
const grouped = groupNav();
const parents = new Set(grouped.flatMap((n) => (n.kind === "kids" ? [n.parent] : [])));
