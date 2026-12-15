import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { BottomBar, Flag, Fold, Folds, Page, PageHead, Row, Rows, Section, Status } from "../components/Calm.tsx";
import { useToast } from "../components/Toast.tsx";
import { go } from "../lib/router.ts";
import { useReleases } from "./useReleases.ts";
import { hex, short, themeIds, themeName, type Mode } from "../lib/tokens.ts";
import { blocking, checks, emptyDraft, isNew, labelOn, releaseFor, variants, type Draft } from "../canvas/model.ts";
import { Specimen } from "../canvas/Specimen.tsx";
import { canApprove, describe, edgeLost, effective, FIGMA, hasConflict, type Conflict, type Viewer } from "./store.ts";
import { useReview } from "./useReview.ts";
import "./proposal.css";

const PUBLISHED = emptyDraft();
const MODES: Mode[] = ["light", "dark"];
const name = (v: Viewer) => (v === "ana" ? "Ana" : "Leandro");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** One page per proposal, calmer: whose turn it is, the author's words, what changes, the rest folded. */
export function ProposalPage() {
  const { nextRoute } = useReleases();
  const toast = useToast();
  const { proposal: p, review: r, viewer, setReview, setViewer, withdraw } = useReview();
  const [text, setText] = useState("");
  const d = effective(p, r);
  const keys = Object.keys(p.draft.by).filter((k) => !isNew(p.draft, k.split(".")[0]));
  const newIds = p.draft.newV.map(([id]) => id);
  const nChanges = keys.length + newIds.length;
  const conflict = hasConflict(p);
  const ok = canApprove(p, r);
  const isAna = viewer === "ana";
  const done = r.approved;
  const shipped = r.approved && r.released;
  const vn = (v: string) => variants(d).find((x) => x[0] === v)?.[1] ?? v;
  const major = releaseFor(d).includes("major");
  const roda = major ? "6.0.0" : "5.3.0", btn = major ? "3.0.0" : "2.4.0";
  const edge = edgeLost(d);

  const resolve = (c: Conflict) => {
    setReview({ conflict: c, resolvedBy: viewer });
    toast(c === "figma" ? "Ghost hover takes Marta's value. Both sides are told." : c === "keep" ? "Kept. Marta is told why." : "Asked. Ghost hover keeps today's value meanwhile.");
  };
  const send = () => {
    if (!text.trim()) return;
    setReview({ comments: [...r.comments, { who: viewer, text: text.trim() }] }); setText("");
  };

  // Joga and Rua only remap primary, so most changes render the same in every theme and show once.
  const sameEverywhere = keys.every((k) => {
    const t = d.V[k]; if (!t || !t.startsWith("color.")) return true;
    return themeIds.every((th) => MODES.every((m) => hex(t, m, th) === hex(t, m, "default")));
  });
  const shownThemes = sameEverywhere ? ["default"] : themeIds;

  const cellLabel = (m: Mode, th: string) => `${sameEverywhere ? "" : `${themeName(th)}, `}${m === "light" ? "Light" : "Dark"}`;
  const pair = (k: string) => {
    const x = describe(k);
    return (
      <div className="pp-pair">{shownThemes.flatMap((th) => MODES.map((m) => {
        const c = labelOn(d.V, x.v, x.state, m, th);
        return (
          <div key={th + m} className="pp-cell" data-mode={m} data-ds-theme={th}>
            <figure><Specimen d={PUBLISHED} v={x.v} size="md" state={x.state} lead={false} /><figcaption>Now</figcaption></figure>
            <span className="pp-ar" aria-label="to">→</span>
            <figure><Specimen d={d} v={x.v} size="md" state={x.state} lead={false} /><figcaption>After</figcaption></figure>
            <em>{cellLabel(m, th)}</em>{c < 4.5 && <strong>{c.toFixed(1)} to 1</strong>}
          </div>
        );
      }))}</div>
    );
  };

  // Checks: one folded line. The one worth a look also sits beside its change.
  type CRow = [string, string, string, "Pass" | "Known" | "Look" | "Fails"];
  const crows: CRow[] = checks(d).filter((c) => c.lvl !== "info").map((c) => [c.t, c.d, c.k === "wa" && c.lvl === "must" ? "na" : c.k, ""] as [string, string, string, string])
    .map(([t, dd, k]) => [t, dd, k, k === "ok" ? "Pass" : k === "na" ? "Known" : k === "no" ? "Fails" : "Look"] as CRow);
  if (keys.includes(FIGMA.key) || edge) crows.push(edge ? ["Ghost edge visible on hover", "Disappears in light. Recommended, not required.", "wa", "Look"] : ["Ghost edge visible on hover", "The edge keeps its contrast against the hover fill.", "ok", "Pass"]);
  const look = crows.filter((c) => c[3] === "Look" || c[3] === "Fails").length;
  const pass = crows.length - look;

  const history: [string, string][] = [
    ["14:02", `Leandro proposed from Canvas, with ${nChanges} change${nChanges > 1 ? "s" : ""}.`],
    ["14:02", "Lint agent ran the checks."],
    ["14:02", "Gloo suggested Ana, who maintains Button."],
  ];
  if (conflict) history.push(["14:21", "Figma sync brought in Marta's change to Ghost hover."]);
  if (r.conflict) history.push(["Today", `${name(r.resolvedBy ?? viewer)} ${r.conflict === "keep" ? "kept Leandro's value for Ghost hover." : r.conflict === "figma" ? "took Marta's value for Ghost hover." : "asked Leandro and Marta to agree."}`]);
  if (done) history.push(["Today", `Ana approved. Merged into the next release${r.note ? `, noting "${r.note}"` : ""}.`]);
  if (shipped) history.push(["Today", `Leandro released Roda ${roda}.`]);

  const status = shipped ? <Status tone="done" lead="Released.">Shipped with Roda {roda}.</Status>
    : done ? <Status tone="done" lead="Merged.">Ships with Roda {roda} on Thursday.</Status>
      : isAna ? <Status tone="you" lead="Waiting on you.">{ok ? "Ready to approve." : "One thing to settle, then you can approve."}</Status>
        : <Status tone="wait" lead="Waiting on Ana.">{ok ? "Nothing to do on your side." : "You or Ana can settle the conflict below."}</Status>;

  const switchTo: [string, () => void] = [`View as ${isAna ? "Leandro" : "Ana"}`, () => setViewer(isAna ? "leandro" : "ana")];
  const bar = done ? (
    <BottomBar text={shipped ? `Released with Roda ${roda}. Nothing left to do here.` : "Merged. Nothing left to do here."} more={[switchTo]}>
      <Button size="sm" onClick={() => go(nextRoute)}>See next release</Button>
    </BottomBar>
  ) : isAna ? (
    <BottomBar text={ok ? "Approving merges it into the next release." : "Settle the conflict to approve."}
      more={[["Decline", () => toast("Decline asks for a reason, then closes the proposal")], ["Open in Canvas", () => go("/components/button/canvas")], switchTo]}>
      <Button size="sm" onClick={() => toast("Request changes asks for a comment first, then sends it back to Leandro")}>Request changes</Button>
      <Button size="sm" variant="primary" disabled={!ok} onClick={() => { setReview({ approved: true }); toast("Approved. Merged into the next release."); }}>Approve</Button>
    </BottomBar>
  ) : (
    <BottomBar text="You can keep editing. Ana only reviews again what looks different."
      more={[["Withdraw", () => { withdraw(); go("/components/button"); toast("Withdrawn. Your draft is still in Canvas."); }], switchTo]}>
      <Button size="sm" onClick={() => toast("Ana gets a nudge in Slack, with a link here")}>Remind Ana</Button>
      <Button size="sm" variant="primary" onClick={() => go("/components/button/canvas")}>Edit in Canvas</Button>
    </BottomBar>
  );

  return (
    <Page narrow bar={bar}>
      <PageHead back={["Proposals", "/proposals"]} status={status} title={p.name}
        meta={`Leandro, from Canvas today. A ${major ? "major" : "minor"} change to Button, which becomes ${btn}.`}
        quote={p.justification || "No justification given."} />

      {conflict && (
        <Section title={r.conflict ? "Settled" : "One thing to settle first"}
          note={!r.conflict ? "Marta changed Ghost hover in Figma 20 minutes ago, the same value this proposal changes. Pick which one Ghost hover should have. Marta is told either way."
            : r.conflict === "keep" ? "Ghost hover keeps Leandro's value. Marta has been told why."
              : r.conflict === "figma" ? "Ghost hover takes Marta's value. Leandro and Marta have been told."
                : "Leandro and Marta were asked to agree. Ghost hover stays as it is today."}>
          <div className="pp-copts" role="group" aria-label="Ghost hover value">
            {([["keep", "Leandro's value", p.draft.V[FIGMA.key], "Stronger, but the edge disappears in light."], ["figma", "Marta's value", FIGMA.to, "Softer than today, and the edge stays."], ["ask", "Let them agree", PUBLISHED.V[FIGMA.key], "Ghost hover stays as it is today for now."]] as [Conflict, string, string, string][]).map(([c, l, t, why]) => {
              const dd: Draft = { ...PUBLISHED, V: { ...PUBLISHED.V, [FIGMA.key]: t } };
              return (
                <button key={c} type="button" className="pp-copt" aria-pressed={r.conflict === c} disabled={done} onClick={() => resolve(c)}>
                  <b>{l}</b>
                  <span className="pp-pv2">{MODES.map((m) => <span key={m} data-mode={m}><Specimen d={dd} v="ghost" size="sm" state="hover" label="Label" lead={false} /></span>)}</span>
                  <span>{why}</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="What changes">
        {blocking(d).length > 0 && <Flag><b>Proposed with an override.</b> A must fails, and Leandro gave a reason. Approving accepts that risk knowingly, and the override stays on the record.</Flag>}
        <div>
          {newIds.map((v) => (
            <div key={v} className="pp-chg">
              <div className="pp-chg-h"><b>{vn(v)}, a new variant</b><span className="pp-tok">from Base</span></div>
              <div className="pp-pair">{shownThemes.flatMap((th) => MODES.map((m) => (
                <div key={th + m} className="pp-cell" data-mode={m} data-ds-theme={th}>
                  {(["default", "hover", "pressed"] as const).map((st) => <figure key={st}><Specimen d={d} v={v} size="md" state={st} lead={false} /><figcaption>{cap(st)}</figcaption></figure>)}
                  <em>{cellLabel(m, th)}</em>
                </div>)))}</div>
            </div>
          ))}
          {keys.map((k) => {
            const x = describe(k); const to = d.V[k];
            const ghostHover = k === FIGMA.key;
            const leftOut = ghostHover && r.conflict === "ask";
            const what = x.state === "hover" ? "on hover" : x.state === "pressed" ? "when pressed" : x.label.toLowerCase();
            return (
              <div key={k} className="pp-chg">
                <div className="pp-chg-h"><b>{vn(x.v)}, {what}</b>
                  <span className="pp-tok">{leftOut ? "unchanged for now" : `${short(x.from)} to ${short(to)}${ghostHover && r.conflict === "figma" ? ", from Marta in Figma" : ""}`}</span></div>
                {leftOut ? <p className="cmuted">Left out of this proposal until Leandro and Marta agree. Ghost hover keeps today's value.</p> : pair(k)}
                {ghostHover && edge && <Flag><b>Look at this one in light.</b> The new hover is the same gray as the Ghost edge, so the edge disappears. Found by Lint agent. It does not block approval.</Flag>}
              </div>
            );
          })}
        </div>
        {sameEverywhere && <p className="cmuted csmall">Looks the same in all three themes, so it is shown once.</p>}
      </Section>

      <Folds>
        <Fold summary={look ? `${pass} checks pass, ${look} to look at` : `All ${pass} checks pass`}>
          <Rows>{crows.map(([t, dd, , s]) => <Row key={t} label={t} mid={dd} status={s} tone={s === "Look" || s === "Fails" ? "warn" : undefined} />)}</Rows>
        </Fold>
        <Fold summary="Reaches 14 places, and 3 teams hear about it when it ships">
          <Rows>{([["Dialog actions", 4], ["Toolbar", 3], ["Card footer", 3], ["Checkout summary", 2], ["Empty state", 2]] as [string, number][]).map(([u, n]) => <Row key={u} label={u} mid={`${n} places`} />)}</Rows>
        </Fold>
        <Fold summary={`Ships Thursday with Roda ${roda}`}>
          <p>{major ? "A variant was renamed, so code that uses the old name breaks. Gloo calls it a major." : newIds.length ? "A variant was added and nothing was renamed or removed, so Gloo calls it a minor." : "Values changed and nothing was renamed or removed, so Gloo calls it a minor."} Any Button maintainer can approve, and one approval is enough. Approving merges it into the next release. It goes live for others when someone releases.</p>
        </Fold>
        <Fold summary={`History, ${history.length} events`}>
          <Rows>{history.map(([t, e], i) => <Row key={i} label={t} mid={e} />)}</Rows>
        </Fold>
      </Folds>

      <Section title="Comments">
        {r.comments.length > 0 && <div>{r.comments.map((c, i) => <p key={i} className="pp-cm"><b>{name(c.who)}</b>{c.text}</p>)}</div>}
        <form className="pp-cform" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={isAna ? "Write a comment" : "Reply or add a note"} aria-label="Comment" />
          <Button size="sm" type="submit">Send</Button>
        </form>
      </Section>
    </Page>
  );
}
