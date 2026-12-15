import { useState, type ReactNode } from "react";
import { Button } from "./Button.tsx";
import { Icon } from "./Icon.tsx";
import { MenuItem, MenuLabel, MenuSep, Popover } from "./Popover.tsx";
import { compare, vname, type VersionSet, type VerView } from "../lib/versions.ts";
import "./versions.css";

/** The version menu at the right end of the tabs row. Quiet on the current version; outlined off it, so it is clear
 *  the page is not what holds today. Next, Current, Earlier (the last three), then Compare versions and All versions. */
export function VersionMenu({ set, view, onView, onAll }: { set: VersionSet; view: VerView; onView: (v: VerView) => void; onAll: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const pick = (v: VerView) => { close(); onView(v); };
  const at = view.mode === "old" || view.mode === "cmp" ? view.v : view.mode === "next" ? set.next!.v : set.current.v;
  const label = view.mode === "cmp" ? `${vname(set, view.v)} and ${set.current.v}` : set.own ? `Version ${at}` : vname(set, at);
  const first = set.earlier[0]?.v ?? set.next?.v;
  return (
    <div className="vmenu">
      <button type="button" className="vmenu-b" data-off={view.mode !== "cur" || undefined} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}<Icon name="down" size={14} />
      </button>
      <Popover open={open} onClose={close} align="end" width={260}>
        {set.next && <><MenuLabel>Next</MenuLabel>
          <MenuItem selected={view.mode === "next"} meta={`${set.next.date}, ${set.next.changes?.length === 1 ? "1 change approved" : `${set.next.changes?.length ?? 0} changes approved`}`} onSelect={() => pick({ mode: "next" })}>{vname(set, set.next.v)}</MenuItem></>}
        <MenuLabel>Current</MenuLabel>
        <MenuItem selected={view.mode === "cur"} meta={set.current.date} onSelect={() => pick({ mode: "cur" })}>{vname(set, set.current.v)}</MenuItem>
        {set.earlier.length > 0 && <><MenuLabel>Earlier</MenuLabel>
          {set.earlier.slice(0, 3).map((x) => <MenuItem key={x.v} selected={view.mode === "old" && view.v === x.v} meta={x.date} onSelect={() => pick({ mode: "old", v: x.v })}>{vname(set, x.v)}</MenuItem>)}</>}
        <MenuSep />
        {first && <MenuItem onSelect={() => pick({ mode: "cmp", v: first })}>Compare versions</MenuItem>}
        <MenuItem meta="in Activity" onSelect={() => { close(); onAll(); }}>All versions</MenuItem>
      </Popover>
    </div>
  );
}

/** The sunken bar under the title block, off the current version. */
export function VersionBar({ set, view, onView }: { set: VersionSet; view: VerView; onView: (v: VerView) => void }) {
  const back = <Button size="sm" onClick={() => onView({ mode: "cur" })}>Back to the current</Button>;
  const cmp = (v: string) => <Button variant="quiet" size="sm" onClick={() => onView({ mode: "cmp", v })}>Compare with the current</Button>;
  let text: ReactNode, acts: ReactNode;
  if (view.mode === "old") {
    const x = set.earlier.find((e) => e.v === view.v)!;
    text = set.own ? <>You are seeing version <b>{x.v}</b>, published on {x.date}. It is read only.</>
      : <>You are seeing this page as it was in <b>Roda {x.v}</b>, published on {x.date}. It is read only.</>;
    acts = <>{cmp(x.v)}{back}</>;
  } else if (view.mode === "next") {
    const n = set.next!;
    text = <>You are seeing version <b>{n.v}</b>, which is not published yet. It goes into Roda {n.into}, on {n.when}.</>;
    acts = <>{cmp(n.v)}{back}</>;
  } else if (view.mode === "cmp") {
    const n = compare(set, view.v).length;
    const others = [...(set.next ? [set.next.v] : []), ...set.earlier.map((e) => e.v)];
    text = <>Comparing <OtherPicker set={set} value={view.v} options={others} onPick={(v) => onView({ mode: "cmp", v })} /> with the current, <b>{vname(set, set.current.v)}</b>. {n === 0 ? "Nothing on this page changed." : n === 1 ? "1 thing changed." : `${n} things changed.`}</>;
    acts = back;
  } else return null;
  return <div className="vbar" role="status"><p>{text}</p><div className="vbar-a">{acts}</div></div>;
}

/** The small menu in the compare bar that picks the other version. */
function OtherPicker({ set, value, options, onPick }: { set: VersionSet; value: string; options: string[]; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="vpick">
      <button type="button" className="vpick-b" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>{vname(set, value)}<Icon name="down" size={12} /></button>
      <Popover open={open} onClose={() => setOpen(false)} width={180}>
        {options.map((v) => <MenuItem key={v} selected={v === value} meta={v === set.next?.v ? "next" : undefined} onSelect={() => { setOpen(false); onPick(v); }}>{vname(set, v)}</MenuItem>)}
      </Popover>
    </span>
  );
}

/** Compare: the other version on the left, the current on the right, then only what changed. */
export function VersionCompare({ set, v, left, right }: { set: VersionSet; v: string; left?: ReactNode; right?: ReactNode }) {
  const rows = compare(set, v);
  const other = v === set.next?.v ? set.next : set.earlier.find((e) => e.v === v)!;
  const name = vname(set, v), cur = vname(set, set.current.v);
  return (
    <div className="tabp">
      {left && right && <div className="vcmp">
        <div><p className="vcmp-h">{v === set.next?.v ? `${name}, next` : `${name}, ${other.date}`}</p>{left}</div>
        <div><p className="vcmp-h">{cur}, current</p>{right}</div>
      </div>}
      <section className="csec">
        <h3 className="csec-h">What changed</h3>
        {rows.length === 0 ? <p className="cmuted">Nothing on this page changed between {name} and {cur}.</p> : (
          <div className="vdiff">
            <div className="vdiff-r vdiff-hd"><span /><span>{name}</span><span>{cur}</span></div>
            {rows.map((r) => <div key={r.label} className="vdiff-r"><b>{r.label}</b><s>{r.then}</s><span>{r.now}</span></div>)}
          </div>
        )}
        <p className="cmuted csmall">Only what changed is listed. What stayed the same is not.</p>
      </section>
    </div>
  );
}

/** "Versions" rows for Activity: each gains See, and Compare for an earlier one. The current has neither. */
export function VersionRows({ set, onView }: { set: VersionSet; onView: (v: VerView) => void }) {
  const rows: [string, string, string, VerView | null, string | null][] = [
    ...(set.next ? [[set.next.v, `Next. ${set.next.line}`, set.next.date, { mode: "next" }, null] as [string, string, string, VerView, null]] : []),
    [set.current.v, `Current. ${set.current.line}`, set.current.date, null, null],
    ...set.earlier.map((e) => [e.v, e.line, e.date, { mode: "old", v: e.v }, e.v] as [string, string, string, VerView, string]),
  ];
  return (
    <div className="vrows">{rows.map(([v, line, date, see, cmp]) => (
      <div key={v} className="vrow">
        <span className="cmono vrow-v">{vname(set, v)}</span><span className="vrow-l">{line}</span><span className="vrow-d">{date}</span>
        <span className="vrow-a">{cmp && <button type="button" className="clink-q" onClick={() => onView({ mode: "cmp", v: cmp })}>Compare</button>}
          {see && <button type="button" className="clink-q" onClick={() => onView(see)}>See</button>}</span>
      </div>
    ))}</div>
  );
}
