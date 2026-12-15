import { useEffect, useState } from "react";
import { Button } from "../components/Button.tsx";
import { Icon } from "../components/Icon.tsx";
import { Select } from "../components/Select.tsx";
import { MenuLabel, MenuSep, Popover } from "../components/Popover.tsx";
import type React from "react";
import type { ThemeId } from "../data/elos.ts";

export type Channel = "web" | "ios" | "slack" | "chat";
export type Simulation = "none" | "deut" | "prot" | "tri" | "blur" | "gray";
export type StageState = { mode: "light" | "dark"; variation: "none" | "hc"; simulate: Simulation; channel: Channel };

const SIM: Record<Simulation, string> = { none: "Normal vision", deut: "Deuteranopia", prot: "Protanopia", tri: "Tritanopia", blur: "Low vision", gray: "No color" };
const FILTER: Record<Simulation, string> = { none: "none", deut: "url(#f-deut)", prot: "url(#f-prot)", tri: "url(#f-tri)", blur: "blur(1.5px)", gray: "grayscale(1)" };

export type Show = "variants" | "sizes" | "states";

/** Preview stage, calmer: three variants by default, sizes and states one click away in the same place.
 *  A quiet row underneath holds the channel, dark and More (high contrast, simulate, fullscreen). */
export function Stage({ theme, state, setState }: { theme: ThemeId; state: StageState; setState: (s: StageState) => void }) {
  const [more, setMore] = useState(false);
  const [full, setFull] = useState(false);
  const [show, setShow] = useState<Show>("variants");
  const set = (p: Partial<StageState>) => setState({ ...state, ...p });
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [full]);
  const check = (on: boolean) => <span className="opt-ck">{on && <Icon name="check" size={14} />}</span>;
  const web = state.channel === "web";
  return (
    <div className="stage-wrap" data-full={full || undefined}>
      <div className="cv" data-mode={state.mode} data-ds-theme={theme} data-variation={state.variation === "hc" ? "hc" : undefined} style={{ filter: FILTER[state.simulate] }}>
        <StageBody channel={state.channel} show={show} />
      </div>
      <div className="under">
        <div className="under-l" role="group" aria-label="Show">
          {(["variants", "sizes", "states"] as Show[]).map((v) => <Button key={v} variant="quiet" size="sm" disabled={!web} aria-pressed={web && show === v} onClick={() => setShow(v)}>{v[0].toUpperCase() + v.slice(1)}</Button>)}
        </div>
        <div className="under-r">
          <span className="under-sel"><Select label="Channel" value={state.channel} onChange={(channel) => set({ channel })} options={[{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "slack", label: "Slack" }, { value: "chat", label: "AI chat" }]} /></span>
          <Button variant="quiet" size="sm" aria-pressed={state.mode === "dark"} aria-label="Preview in dark" title="Preview in dark" leadingIcon={<Icon name="moon" />} onClick={() => set({ mode: state.mode === "dark" ? "light" : "dark" })} />
          <span className="rel">
            <Button variant="quiet" size="sm" aria-expanded={more} onClick={() => setMore(!more)}>More</Button>
            <Popover open={more} onClose={() => setMore(false)} align="end" width={240}>
              <button className="g-menu-item" onClick={() => set({ variation: state.variation === "hc" ? "none" : "hc" })}>{check(state.variation === "hc")}High contrast</button>
              <MenuSep /><MenuLabel>Simulate, preview only</MenuLabel>
              {(Object.keys(SIM) as Simulation[]).map((v) => <button key={v} className="g-menu-item" onClick={() => set({ simulate: v })}>{check(state.simulate === v)}{SIM[v]}</button>)}
              <MenuSep /><button className="g-menu-item" onClick={() => { setMore(false); setFull(!full); }}>{check(false)}{full ? "Exit fullscreen" : "Fullscreen"}</button>
            </Popover>
          </span>
        </div>
      </div>
      {(state.simulate !== "none" || state.variation === "hc") && <p className="under-note">{state.simulate !== "none" ? `Simulating ${SIM[state.simulate].toLowerCase()}. Nothing ships.` : "High contrast variation, shipped."}</p>}
      <SimFilters />
    </div>
  );
}

function StageBody({ channel, show }: { channel: Channel; show: Show }) {
  const B = (p: Parameters<typeof Button>[0]) => <Button tabIndex={-1} {...p} />;
  if (channel === "ios") return (
    <div className="phone"><div className="phone-st"><span>9:41</span><span>●●●</span></div><h4>Publish this release?</h4><p>12 changes, 2 need a second review.</p>
      {B({ variant: "primary", size: "lg", children: "Publish" })}{B({ size: "lg", children: "Review" })}</div>);
  if (channel === "slack") return (
    <div className="msg"><span className="msg-av" /><div><b>Gloo</b> <span className="t-caption muted">app</span><p>Release 2.4.0 for Roda is ready. 12 changes, 2 need a second review.</p>
      <div className="msg-bk"><span data-pri>Publish</span><span>Review</span></div></div></div>);
  if (channel === "chat") return (
    <div className="chatfb"><div className="chatfb-u">Can we ship the Roda release?</div><div>Release 2.4.0 is ready with 12 changes. Two still need a second review.<br /><br />Reply <b>publish</b>, <b>review</b> or <b>cancel</b>.</div></div>);
  const fig = (b: React.ReactNode, c: string, k: string) => <figure key={k}>{b}<figcaption>{c}</figcaption></figure>;
  if (show === "sizes") return <div className="set">{(["xs", "sm", "md", "lg"] as const).map((z, i) => fig(B({ variant: "primary", size: z, children: "Publish" }), ["24", "32", "40, default", "48"][i], z))}</div>;
  if (show === "states") return <div className="set">{fig(B({ variant: "primary", children: "Publish" }), "Default", "d")}{(["hover", "focus", "disabled", "loading"] as const).map((st) => fig(B({ variant: "primary", previewState: st, children: "Publish" }), st[0].toUpperCase() + st.slice(1), st))}</div>;
  return <div className="set">{fig(B({ variant: "primary", children: "Publish" }), "Primary", "p")}{fig(B({ children: "Review" }), "Secondary", "s")}{fig(B({ variant: "ghost", children: "Cancel" }), "Ghost", "g")}</div>;
}

function SimFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id="f-deut"><feColorMatrix type="matrix" values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0" /></filter>
      <filter id="f-prot"><feColorMatrix type="matrix" values="0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0" /></filter>
      <filter id="f-tri"><feColorMatrix type="matrix" values="1.256 -0.077 -0.179 0 0  -0.078 0.931 0.148 0 0  0.005 0.691 0.304 0 0  0 0 0 1 0" /></filter>
    </svg>
  );
}
