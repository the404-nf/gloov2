import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { BottomBar, Fold, Folds, Page, PageHead, Row, Rows, Section, Status } from "../components/Calm.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { go } from "../lib/router.ts";
import { changeKeys } from "../canvas/model.ts";
import { Specimen } from "../canvas/Specimen.tsx";
import { effective, nextReleaseOf, type Item } from "./store.ts";
import { useReview } from "./useReview.ts";
import "./review.css";
import "./proposal.css";

/** Next release, calmer: when it ships and whether anything is in the way, what is in it, the rest folded. */
export function ReleasePage() {
  const toast = useToast();
  const { proposal: p, review: r, viewer, setReview } = useReview();
  const [notes, setNotes] = useState<"people" | "agents">("people");
  const [sheet, setSheet] = useState(false);
  const [why, setWhy] = useState("");
  const { btn, items, inc, v, kind } = nextReleaseOf(p, r);
  const d = effective(p, r);
  const hoverOnly = changeKeys(d).every((k) => k.endsWith("fill.hover"));
  const hold = (id: string) => setReview({ held: r.held.includes(id) ? r.held.filter((x) => x !== id) : [...r.held, id] });
  const by = (n: string) => (n.toLowerCase() === viewer ? "you" : n);

  const show: Record<string, [string, string]> = {
    btn: [p.name, btn ? `Button ${btn.ver}, a ${btn.kind.toLowerCase()}. From ${by("Leandro") === "you" ? "you" : "Leandro"}, approved by ${by("Ana")}${r.conflict === "figma" ? ", with Marta's Ghost hover" : ""}.` : ""],
    inp: ["Placeholder contrast fixed in Rua dark", `Input 1.8.1, a fix. From Marta, approved by ${by("Leandro")}.`],
    tok: ["Brasa 600 for Ginga Joga", `Tokens, brasa.600, for white text on orange. From the Joga team, approved by ${by("Leandro")}.`],
    doc: ["Card usage rules rewritten, with 2 new musts", `Card, docs only. From Docs agent for Marta, approved by ${by("Ana")}.`],
  };
  const thumb = (i: Item) => i.id === "btn" ? <span data-mode="light"><Specimen d={d} v="secondary" size="sm" state="hover" label="Label" lead={false} /></span>
    : i.id === "inp" ? <span className="th-input">Email</span> : i.id === "tok" ? <span className="th-sw" /> : <span className="th-doc"><i /><i /></span>;

  const dest: [string, string, boolean][] = [
    ["Figma library", `Roda Components, ${inc.filter((i) => i.ver).length} component${inc.filter((i) => i.ver).length === 1 ? "" : "s"} republished`, true],
    ["Web, React", `@ginga/roda-web ${v}, pull request in ginga/web`, true],
    ["Android, Compose", btn && hoverOnly ? `roda-android ${v}. Hover is not used on touch, so Button ships unchanged` : `roda-android ${v}`, true],
    ["Agents", `MCP and llms.txt, read from the moment it ships${inc.some((i) => i.id === "doc") ? ", with the new Card rules" : ""}`, true],
    ["People who follow", "Checkout, Growth and Joga get one digest in Slack", true],
    ...(btn ? [["iOS, SwiftUI", `No implementation of Button ${btn.ver} yet. iOS keeps 2.3.0 and Health flags it`, false] as [string, string, boolean]] : []),
  ];
  const lagging = dest.filter((x) => !x[2]).length;
  const held = items.length - inc.length;

  const bar = r.released
    ? <BottomBar text="Released. Nothing left to do here." />
    : <BottomBar text="It ships by itself on Thursday.">
      <Button size="sm" onClick={() => toast("Pick another window, or raise the version")}>Change date</Button>
      <Button size="sm" disabled={!kind} onClick={() => setSheet(true)}>Release now</Button>
    </BottomBar>;

  return (
    <Page narrow bar={bar}>
      <PageHead back={["Releases", "/releases"]} title={`Roda ${v}`}
        status={r.released ? <Status tone="done" lead="Released.">Just now, by {by("Leandro") === "you" ? "you" : "Leandro"}.</Status> : <Status tone="wait" lead="Ships Thursday 4 Dec at 10:00.">{kind ? "Nothing is in the way." : "Nothing to ship yet."}</Status>}
        meta={kind ? `A ${kind} release, from 5.2.0. ${inc.length} change${inc.length === 1 ? "" : "s"}${held ? `, ${held} held back` : ""}.` : "Everything is held back, so there is no new version yet."} />

      <Section title="What's in it">
        <div className="clis">
          {items.map((i) => {
            const h = r.held.includes(i.id);
            return (
              <div key={i.id} className="cli" data-held={h || undefined}>
                <span className="rel-th">{thumb(i)}</span>
                <span className="cli-t"><b>{show[i.id][0]}</b><small>{show[i.id][1]}</small></span>
                {i.id === "btn" && <Button variant="quiet" size="sm" onClick={() => go("/proposals/current")}>Open</Button>}
                {!r.released && <Button variant="quiet" size="sm" onClick={() => hold(i.id)}>{h ? "Put back" : "Hold back"}</Button>}
              </div>
            );
          })}
        </div>
        {!btn && !r.released && <p className="cmuted csmall">{p.name} is still in review. It joins if Ana approves before Thursday. <button type="button" className="clink" onClick={() => go("/proposals/current")}>Open it</button></p>}
      </Section>

      <Folds>
        <Fold key={lagging ? "lag" : "ok"} open={lagging > 0} summary={lagging ? `Goes to ${dest.length - lagging} places, iOS is not ready` : `Goes to ${dest.length} places, all ready`}>
          <Rows>{dest.map(([t, s, ok]) => <Row key={t} label={t} mid={s} status={ok ? "Ready" : "Not ready"} tone={ok ? undefined : "warn"} />)}</Rows>
        </Fold>
        <Fold summary="Release notes, written by Gloo">
          <div className="csec">
            <div><Segmented label="Notes for" value={notes} onChange={setNotes} options={[{ value: "people", label: "For people" }, { value: "agents", label: "For agents" }]} /></div>
            {notes === "people"
              ? <ul>{inc.map((i) => <li key={i.id}>{show[i.id][0]}{i.object !== "Tokens" ? ` (${i.object})` : ""}</li>)}</ul>
              : <pre className="cpre">{`release: roda ${v}   # ${kind || "nothing yet"}, from 5.2.0\nchanged:\n${inc.map((i) => `  - ${i.object.toLowerCase()}${i.ver ? ` ${i.ver}` : ""}   # ${i.title.toLowerCase()}`).join("\n")}`}</pre>}
          </div>
        </Fold>
        <Fold summary={`Why ${v}`}>
          <p>{kind === "major" ? "One change renames a variant, so code that uses the old name breaks. Gloo calls that a major." : "Nothing was renamed or removed, so nothing breaks for the teams who use Roda. Gloo calls that a minor."} You can raise the number, never lower it. Ginga Joga and Ginga Rua ship with the base.</p>
        </Fold>
        <Fold summary="Who can release">
          <p>Releases go out on the weekly window. Release now is for fixes that can't wait, and only DesignOps or the Frontend tech lead can use it. Agents never release.</p>
        </Fold>
        {r.releaseWhy && <Fold summary="Why it went out early"><p>{r.releaseWhy}</p></Fold>}
      </Folds>

      <Dialog open={sheet} title={`Release Roda ${v} now?`} onClose={() => setSheet(false)}>
        <div className="rq">
          <dl className="sum">
            <dt>Version</dt><dd><b>{v}, {kind}</b></dd>
            <dt>Contains</dt><dd>{inc.length} changes{held ? `, ${held} held back` : ""}</dd>
            <dt>Goes to</dt><dd>Figma, web, Android, MCP, Slack digest</dd>
            {btn && <><dt>Not ready</dt><dd>iOS keeps Button 2.3.0</dd></>}
            <dt>Instead of</dt><dd>Thursday 10:00 window</dd>
          </dl>
          <label className="f">Why now<textarea value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Shown to the teams who follow Roda" /></label>
          <footer className="sheet-f"><Button variant="quiet" onClick={() => setSheet(false)}>Keep Thursday</Button>
            <Button variant="primary" disabled={!why.trim()} onClick={() => { setReview({ released: true, releaseWhy: why.trim() }); setSheet(false); toast(`Roda ${v} released`); }}>Release {v}</Button></footer>
        </div>
      </Dialog>
    </Page>
  );
}
