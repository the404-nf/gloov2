import { AgentSwitch } from "../components/Calm.tsx";
import { En } from "../i18n/En.tsx";
import { useAgentView } from "../lib/agentView.ts";
import { tx, typed } from "../i18n/t.ts";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../components/Button.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { Icon } from "../components/Icon.tsx";
import { Popover } from "../components/Popover.tsx";
import { Segmented } from "../components/Segmented.tsx";
import { useToast } from "../components/Toast.tsx";
import { released } from "../agent/story.ts";
import { useStory } from "../agent/useStory.ts";
import { agentYaml, baseDraft, changes, checks, DANGER_RULE, emptyRule, reviewLine, ruleIssue, SECTIONS, STRENGTH, type GDraft, type GRule, type Level, type ReadBy, type Texts } from "../data/guidelines.ts";
import { BUTTON_EXAMPLES, DoDont } from "../pages/buttonExamples.tsx";
import "../pages/component-page.css";
import "./guidelines.css";

/** The draft lives for the session: typed text does not need to outlive it (handoff 10). */
const KEY = "gloo-prototype:guidelines-draft";
const load = (): GDraft => { try { const s = sessionStorage.getItem(KEY); return s ? (JSON.parse(s) as GDraft) : baseDraft(); } catch { return baseDraft(); } };
const save = (d: GDraft | null) => { try { if (d) sessionStorage.setItem(KEY, JSON.stringify(d)); else sessionStorage.removeItem(KEY); } catch { /* private mode */ } };

/** Text that can be typed over in place. It takes the new value when it loses focus. */
function Ed({ value, onChange, className, ph, tag = "p" }: { value: string; onChange: (v: string) => void; className?: string; ph?: string; tag?: "p" | "b" | "span" }) {
  const T = tag;
  // In Portuguese the text shows translated, so only a real edit (not a focus and blur) counts as a change.
  const shown = typed(value);
  return <T className={["ged", className].filter(Boolean).join(" ")} contentEditable="plaintext-only" suppressContentEditableWarning role="textbox" aria-label={ph}
    data-ph={ph && tx(ph)} onBlur={(e) => { const v = (e.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim(); if (v !== shown) onChange(v); }}
    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); } }}><En>{shown}</En></T>;
}

/** The guidelines editor: the Guidelines page as it reads today, in one column, every text typed over in place. */
export function GuidelinesEditor({ theme, onExit }: { theme: string; onExit: () => void }) {
  const toast = useToast();
  const { story } = useStory();
  const destructiveOut = released(story);
  const [d, setD] = useState<GDraft>(load);
  const [sel, setSel] = useState<string | null>(null);
  const [agent, setAgent] = useAgentView();
  const [add, setAdd] = useState(false);
  const [asking, setAsking] = useState(false);
  const [words, setWords] = useState("");
  const [suggest, setSuggest] = useState<GRule | null>(null);
  const [confirm, setConfirm] = useState(false);

  const base = baseDraft();
  const cs = changes(base, d);
  const ck = checks(d, destructiveOut);
  const failed = ck.some((c) => !c.ok);
  const can = cs.length > 0 && !failed;
  const rule = d.rules.find((r) => r.id === sel) ?? null;

  const put = (next: GDraft) => { setD(next); save(next); };
  const setRule = (id: string, p: Partial<GRule>) => put({ ...d, rules: d.rules.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  const setText = <K extends keyof Texts>(k: K, v: Texts[K]) => put({ ...d, texts: { ...d.texts, [k]: v } });
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !confirm && !add) setSel(null); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [confirm, add]);

  const addRule = () => {
    const r = emptyRule(d.rules.length + 1);
    put({ ...d, rules: [...d.rules, r] }); setSel(r.id); setAdd(false);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-rule="${r.id}"] .ged-rt`)?.focus());
  };
  const draftWithGloo = () => { setAdd(false); setAsking(true); setSel(null); };
  const accept = () => { if (!suggest) return; put({ ...d, rules: [...d.rules, suggest] }); setSuggest(null); setSel(null); toast("Added to Always"); };

  const ruleBlock = (r: GRule) => {
    const issue = ruleIssue(r, destructiveOut);
    const ex = r.ex ? BUTTON_EXAMPLES[r.ex] : undefined;
    return (
      <div key={r.id} className="gerule" data-rule={r.id} data-sel={sel === r.id || undefined} onClick={() => setSel(r.id)}>
        <Ed tag="b" className="ged-rt" value={r.rule} ph="Say the rule in one sentence" onChange={(v) => setRule(r.id, { rule: v })} />
        <Ed tag="span" className="ged-rw" value={r.why} ph="Why it matters" onChange={(v) => setRule(r.id, { why: v })} />
        {r.readBy !== "everyone" && <span className="ctag gerby">Only {r.readBy}</span>}
        {issue && <p className="geiss"><i />{issue}</p>}
        {ex && <DoDont ex={ex} theme={theme} />}
      </div>
    );
  };

  const page = (
    <div className="gepage">
      <section className="gesec"><h3 className="csec-h">Use it when</h3><Ed className="cmuted" value={d.texts.useWhen} ph="When to use Button" onChange={(v) => setText("useWhen", v)} /></section>
      <section className="gesec"><h3 className="csec-h">Use something else when</h3>
        {d.texts.elseWhen.map((t, i) => <Ed key={i} className="cmuted" value={t} ph="When to use something else" onChange={(v) => setText("elseWhen", d.texts.elseWhen.map((x, j) => (j === i ? v : x)))} />)}</section>
      {SECTIONS.map(([lv, title]) => (
        <section key={lv} className="gesec"><h3 className="csec-h">{title}</h3>
          {d.rules.filter((r) => r.level === lv).map(ruleBlock)}
          {!d.rules.some((r) => r.level === lv) && <p className="cmuted csmall">No rule here yet.</p>}
        </section>
      ))}
      <section className="gesec"><h3 className="csec-h">Accessibility</h3><Ed className="cmuted" value={d.texts.access} ph="How everyone can use it" onChange={(v) => setText("access", v)} /></section>
      {suggest && (
        <div className="gesug" role="status">
          <p className="csmall cmuted"><Icon name="spark" size={12} /> Gloo wrote this from your words. It goes to Always, since it is a Must.</p>
          <b>{suggest.rule}</b><span className="cmuted">{suggest.why}</span>
          <div className="gesug-a"><Button size="sm" variant="primary" onClick={accept}>Accept</Button><Button size="sm" variant="quiet" onClick={() => setSuggest(null)}>Discard</Button></div>
        </div>
      )}
      {asking && !suggest && (
        <form className="geask" onSubmit={(e) => { e.preventDefault(); setSuggest(DANGER_RULE); setAsking(false); setWords(""); }}>
          <input autoFocus value={words} onChange={(e) => setWords(e.target.value)} placeholder="Say it in your words, such as “deleting should look dangerous”" aria-label="Say it in your words" />
          <Button size="sm" type="submit" leadingIcon={<Icon name="spark" />}>Draft</Button>
          <Button size="sm" variant="quiet" type="button" onClick={() => setAsking(false)}>Cancel</Button>
        </form>
      )}
      <div className="rel geadd">
        <Button variant="quiet" size="sm" leadingIcon={<Icon name="plus" />} aria-expanded={add} onClick={() => setAdd(!add)}>Add</Button>
        <Popover open={add} onClose={() => setAdd(false)} width={300}>
          <div className="geaddm">
            <button type="button" onClick={addRule}><b>A rule</b><small>A sentence, its reason and how strong it is</small></button>
            <button type="button" onClick={() => { setAdd(false); toast("Building an example is not designed yet"); }}><b>An example</b><small>A do and a don't, made with Button</small></button>
            <button type="button" onClick={() => { setAdd(false); toast("Adding a paragraph or a section is not designed yet"); }}><b>Text</b><small>A paragraph or a new section</small></button>
            <hr />
            <button type="button" onClick={draftWithGloo}><b>Draft with Gloo</b><small>Say it in your words, and Gloo writes the block for you to accept</small></button>
          </div>
        </Popover>
      </div>
    </div>
  );

  const inDraft = (
    <>
      <h3 className="gep-t">In this draft</h3>
      {cs.length > 0 && <ul className="gechg">{cs.map((c, i) => <li key={i}><b>{c.title}</b><span>{c.what}</span></li>)}</ul>}
      <p className="cmuted csmall">{reviewLine(cs)}</p>
    </>
  );
  let side: ReactNode;
  if (rule && !agent) side = (
    <>
      <h3 className="gep-t">Rule</h3>
      <div className="gef"><span className="gef-l">How strong</span>
        <Segmented label="How strong" value={rule.level} onChange={(v: Level) => setRule(rule.id, { level: v })} options={SECTIONS.map(([v]) => ({ value: v, label: STRENGTH[v][0] }))} />
        <p className="csmall">{STRENGTH[rule.level][1]}</p></div>
      <div className="gef"><span className="gef-l">Example</span>
        {rule.ex ? <><p className="csmall">A do and a don't</p><div className="gef-a">
          <Button variant="quiet" size="sm" onClick={() => toast("Building an example is not designed yet")}>Edit example</Button>
          <Button variant="quiet" size="sm" onClick={() => setRule(rule.id, { ex: undefined })}>Remove</Button></div></>
          : <p className="csmall cmuted">None yet</p>}</div>
      <div className="gef"><span className="gef-l">Read by</span>
        <Segmented label="Read by" value={rule.readBy} onChange={(v: ReadBy) => setRule(rule.id, { readBy: v })} options={[{ value: "everyone", label: "Everyone" }, { value: "people", label: "People" }, { value: "agents", label: "Agents" }]} /></div>
      <div className="gef-a"><Button variant="quiet" size="sm" onClick={() => { put({ ...d, rules: d.rules.filter((r) => r.id !== rule.id) }); setSel(null); }}>Delete rule</Button></div>
      <p className="cmuted csmall">Every rule needs its reason. Agents get the reason with the rule.</p>
    </>
  );
  else if (failed && !agent) side = (
    <>
      <h3 className="gep-t">Before you can propose</h3>
      <ul className="gechk">{ck.map((c) => (
        <li key={c.label} data-ok={c.ok || undefined}>
          <span className="gechk-m" aria-label={c.ok ? "Passed" : "Not yet"}>{c.ok && <Icon name="check" size={10} />}</span>
          <span><b>{c.label}</b><small>{c.detail}</small></span>
        </li>
      ))}</ul>
      <p className="cmuted csmall">{reviewLine(cs)}</p>
    </>
  );
  else side = inDraft;

  return (
    <div className="ge">
      <header className="gebar">
        <Button variant="quiet" size="sm" aria-label="Close" leadingIcon={<Icon name="close" />} onClick={onExit} />
        <b className="gebar-t">Guidelines of Button</b>
        <span className="cmuted csmall gebar-s">{cs.length ? "Your draft. Saved." : "No changes yet."}</span>
        <span className="gebar-sp" />
        <AgentSwitch /><i className="ch-sep" aria-hidden />
        <Button variant="primary" size="sm" disabled={!can} title={failed ? "A check failed. See the right side." : cs.length ? undefined : "Nothing changed yet"} onClick={() => setConfirm(true)}>Review and propose</Button>
      </header>
      <div className="gebody">
        <div className="gecentre" onClick={(e) => { if (!(e.target as Element).closest(".gerule, .geadd, .gesug, .geask")) setSel(null); }}>
          {agent ? <div className="gepage"><p className="cmuted csmall">What an agent will get for this draft, before anyone reviews it.</p><pre className="cpre">{agentYaml(d, base)}</pre></div> : page}
        </div>
        <aside className="gepanel" aria-label={rule && !agent ? "Rule" : "Draft"}>{side}</aside>
      </div>
      <Dialog open={confirm} title="Propose these changes?" onClose={() => setConfirm(false)}>
        <div className="geconf">
          <ul className="gechg">{cs.map((c, i) => <li key={i}><b>{c.title}</b><span>{c.what}</span></li>)}</ul>
          <p className="cmuted">{reviewLine(cs)} Nothing changes on the Guidelines tab until it is approved.</p>
          <footer className="sheet-f"><Button variant="quiet" onClick={() => setConfirm(false)}>Keep editing</Button>
            <Button variant="primary" onClick={() => { const full = cs.some((c) => c.full); save(null); setConfirm(false); onExit(); toast(full ? "Proposed. It goes to a full review." : "Proposed. Ana is asked to review."); }}>Propose</Button></footer>
        </div>
      </Dialog>
    </div>
  );
}
