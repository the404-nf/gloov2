import { useState } from "react";
import { Button } from "../components/Button.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { label, tokens, px as tokenPx, whyHidden } from "../lib/tokens.ts";
import { blocking, changeCount, changeKeys, CTX, releaseFor, variants, type Ctx, type Draft, type Pending } from "./model.ts";
import { CheckIcon } from "./Inspector.tsx";

/** Request a token: two lanes, checks before it reaches anyone, keep designing with it as pending. */
export function RequestSheet({ req, onClose, onSend }: { req: { ctx: Ctx; key: string; q: string } | null; onClose: () => void; onSend: (p: Pending, use: boolean) => void }) {
  return <Dialog open={!!req} title="Request a token" onClose={onClose}>{req && <RequestBody key={req.key + req.q} req={req} onClose={onClose} onSend={onSend} />}</Dialog>;
}
function RequestBody({ req, onClose, onSend }: { req: { ctx: Ctx; key: string; q: string }; onClose: () => void; onSend: (p: Pending, use: boolean) => void }) {
  const c = CTX[req.ctx]; const isSp = c.kind !== "color";
  const [lane, setLane] = useState<"value" | "role">("value");
  const [pxv, setPx] = useState(parseInt(req.q) || (req.ctx === "padX" ? 10 : req.ctx === "gap" ? 3 : req.ctx === "radius" ? 10 : 0));
  const auto = isSp ? (c.kind === "space" ? `space.${pxv / 4}` : `radius.${pxv}`) : "action.subtle.bg";
  const [name, setName] = useState<string | null>(null);
  const [why, setWhy] = useState("Small buttons in dense tables feel cramped at 8 and loose at 12.");
  const [use, setUse] = useState(true);
  const scale = tokens.filter((t) => t.path.startsWith(c.prefix) && t.type === "dimension");
  const dup = isSp ? scale.find((t) => tokenPx(t.path) === pxv) : undefined;
  const near = isSp ? scale.filter((t) => Math.abs(tokenPx(t.path) - pxv) <= 2 && tokenPx(t.path) !== pxv) : [];
  const offGrid = c.kind === "space" && pxv % 4 !== 0 && pxv !== 2 && pxv !== 6;
  const finalName = (name ?? auto).trim() || auto;
  return (
    <div className="rq">
      <div className="lane">
        <button data-on={lane === "value" || undefined} onClick={() => setLane("value")}><b>New value</b>A primitive for an existing role. Automatic checks, one DesignOps approval.</button>
        <button data-on={lane === "role" || undefined} onClick={() => setLane("role")}><b>New role</b>A semantic token. Full proposal with impact and a DDR, every theme maps it.</button>
      </div>
      <div className="two">
        {isSp && <label className="f">Value in px<input type="number" value={pxv} min={0} max={200} onChange={(e) => setPx(+e.target.value)} /></label>}
        <label className="f">Suggested name<input type="text" value={name ?? auto} onChange={(e) => setName(e.target.value)} /></label>
      </div>
      <div><div className="f-l">Where it may be used</div>
        <div className="uses"><label><input type="checkbox" defaultChecked />{c.title}</label><label><input type="checkbox" />Between components</label><label><input type="checkbox" />Page layout</label></div></div>
      <label className="f">Why<textarea value={why} onChange={(e) => setWhy(e.target.value)} /></label>
      <div><div className="f-l">Checked before it reaches anyone</div>
        <div className="plist">
          {dup && <div><span className="ck-wa"><CheckIcon k="wa" /></span><span><b className="t-code">{label(dup.path)}</b> is already {pxv}px, made for {whyHidden(dup)}. Asking DesignOps to widen its use may be enough.</span><span className="reach">should</span></div>}
          {offGrid && <div><span className="ck-wa"><CheckIcon k="wa" /></span><span>{pxv} is off the 4px grid. Half steps exist only for icon gaps.</span><span className="reach">should</span></div>}
          {near.length > 0 && <div><span className="ck-wa"><CheckIcon k="wa" /></span><span>Near duplicate of {near.map((n) => `${label(n.path)} (${tokenPx(n.path)})`).join(" and ")}</span><span className="reach">should</span></div>}
          <div><span className="ck-ok"><CheckIcon k="ok" /></span><span>Name follows the scale</span><span /></div>
          {lane === "role" && <div><span className="ck-na"><CheckIcon k="na" /></span><span>Needs a DDR and a mapping in Joga and Rua</span><span /></div>}
        </div></div>
      <label className="ckb"><input type="checkbox" checked={use} onChange={(e) => setUse(e.target.checked)} /><span>Use it in this draft while it's reviewed. The proposal waits for the request.</span></label>
      <p className="muted t-caption">Goes to DesignOps, owners of the Roda foundation. {lane === "role" ? "Opens as its own proposal." : "Usually answered the same day."}</p>
      <footer className="sheet-f"><Button variant="quiet" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={() => onSend({ name: finalName.replace(/(\d)\.(\d)/g, "$1-$2"), px: pxv, ctx: req.ctx, lane: lane === "value" ? "new value" : "new role" }, use)}>Send request</Button></footer>
    </div>
  );
}

/** Review and propose: the summary of the draft, the gate, and a justification that is always asked for. */
export function ProposeSheet({ open, d, name, onClose, onPropose }: { open: boolean; d: Draft; name: string; onClose: () => void; onPropose: (justification: string) => void }) {
  const [j, setJ] = useState("");
  const own = blocking(d);
  const vs = [...new Set(changeKeys(d).map((k) => k.split(".")[0]))].map((v) => (v === "base" ? "Base" : variants(d).find((x) => x[0] === v)?.[1] ?? v));
  const n = changeCount(d);
  return (
    <Dialog open={open} title="Ready to propose?" onClose={onClose}>
      <div className="rq">
        <dl className="sum">
          <dt>Name</dt><dd><b>{name || "Untitled change"}</b></dd>
          <dt>Changes</dt><dd>{n ? `${n} in ${[...vs, ...d.newV.map(([id]) => d.V[`${id}.name`])].join(", ")}` : "nothing yet"}</dd>
          <dt>Reaches</dt><dd>14 places, 3 themes, 2 modes</dd>
          <dt>Release</dt><dd>{releaseFor(d)}</dd>
          <dt>Reviewer</dt><dd>Ana, suggested from ownership</dd>
          <dt>Waits on</dt><dd>{d.pend.length ? d.pend.map((p) => label(p.name)).join(", ") : "nothing"}</dd>
        </dl>
        {own.length
          ? <div className="pinfo pinfo-bad"><CheckIcon k="no" /><span>{own.map((c) => `${c.t}: ${c.d}`).join(". ")}. You can still propose with a reason, and the reviewer sees the override.</span></div>
          : <div className="pinfo"><CheckIcon k="ok" /><span>Every must passes. The Joga dark focus issue is known and doesn't block.</span></div>}
        <label className="f">Justification{own.length ? " (required for the override)" : ""}
          <textarea value={j} onChange={(e) => setJ(e.target.value)} placeholder={own.length ? "Why is it right to ship this although a must fails?" : "Why this change? Reviewers and agents read it, and it stays on the record."} /></label>
        <footer className="sheet-f"><Button variant="quiet" onClick={onClose}>Keep editing</Button>
          <Button variant="primary" disabled={!n || (own.length > 0 && !j.trim())} onClick={() => onPropose(j.trim())}>{own.length ? "Propose with override" : "Open proposal"}</Button></footer>
      </div>
    </Dialog>
  );
}
