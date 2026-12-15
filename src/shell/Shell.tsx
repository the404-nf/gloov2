import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar.tsx";
import { AskPanel, type AskStart } from "./AskPanel.tsx";
import { SearchDialog } from "./SearchDialog.tsx";
import { Icon } from "../components/Icon.tsx";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { themes, type ThemeId } from "../data/elos.ts";
import { useLooks } from "../lib/looks.ts";
import "./shell.css";

/** Open Search or ask from any page inside the shell. */
export const openSearch = () => { dispatchEvent(new Event("gloo:find")); };

export function Shell({ route, crumbs, links = [], scope, theme, setTheme, children }: {
  route: string; crumbs: string[]; /** Where each crumb goes; none for the last or a group label. */ links?: (string | undefined)[]; scope: string; theme: ThemeId; setTheme: (t: ThemeId) => void; children: ReactNode;
}) {
  const { mode: appearance, setLooks: setAppearance } = useLooks();
  const [ask, setAsk] = useState(false);
  const [askStart, setAskStart] = useState<{ n: number; s?: AskStart }>({ n: 0 });
  const [find, setFind] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setFind((f) => !f); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  useEffect(() => setFind(false), [route]);
  useEffect(() => { const f = () => setFind(true); addEventListener("gloo:find", f); return () => removeEventListener("gloo:find", f); }, []);
  useEffect(() => {
    const f = (e: Event) => { setAskStart((a) => ({ n: a.n + 1, s: (e as CustomEvent<AskStart>).detail })); setAsk(true); };
    addEventListener("gloo:ask", f); return () => removeEventListener("gloo:ask", f);
  }, []);
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => setNavOpen(false), [route]);
  const t = themes.find((x) => x.id === theme)!;
  return (
    <div className="app" data-nav-open={navOpen || undefined}>
      <Sidebar onSearch={() => setFind(true)} route={route} theme={theme} setTheme={setTheme} appearance={appearance} setAppearance={setAppearance} />
      <section className="main" onClick={(e) => { if (navOpen && !(e.target as Element).closest(".burger")) setNavOpen(false); }}>
        <div className="bar">
          <Button className="burger" variant="quiet" size="sm" aria-label="Open navigation" leadingIcon={<Icon name="menu" />} onClick={() => setNavOpen(true)} />
          <div className="crumb">
            {crumbs.map((c, i) => i < crumbs.length - 1
              ? <span key={i} className="crumb-i">{links[i] ? <a className="crumb-a" href={"#" + links[i]}>{c}</a> : c}<Icon name="chev" size={12} /></span>
              : <b key={i} aria-current="page">{c}</b>)}
            {theme !== "default" && <Badge tone="info">Viewing {t.name.replace("Roda ", "")} theme</Badge>}
          </div>
          <Button variant="ghost" size="sm" leadingIcon={<Icon name="spark" />} aria-label="Ask Gloo" aria-pressed={ask} onClick={() => setAsk(!ask)}><span className="ask-l">Ask Gloo</span></Button>
        </div>
        {find && <SearchDialog onClose={() => setFind(false)} onAsk={(st) => { setAskStart({ n: askStart.n + 1, s: st }); setAsk(true); }} />}
        <div className="mainb">
          <div className="scroll">{children}</div>
          {ask && <AskPanel key={askStart.n} page={scope} start={askStart.s} onClose={() => setAsk(false)} />}
        </div>
      </section>
    </div>
  );
}
