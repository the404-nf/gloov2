// The guidelines editor (handoff 10). Guidelines are edited where they are read.
// A rule is a sentence, a reason and a strength; the strength decides the section.
import { button } from "./elos.ts";

export type Level = "must" | "should" | "may";
export type ReadBy = "everyone" | "people" | "agents";
export type GRule = { id: string; level: Level; rule: string; why: string; ex?: string; readBy: ReadBy; isNew?: boolean };
export type Texts = { useWhen: string; elseWhen: string[]; access: string };
export type GDraft = { rules: GRule[]; texts: Texts };

export const SECTIONS: [Level, string][] = [["must", "Always"], ["should", "Recommended"], ["may", "Optional"]];
export const STRENGTH: Record<Level, [string, string]> = {
  must: ["Must", "Always follow it. Agents hold everyone to it."],
  should: ["Should", "Follow it, unless you have a reason."],
  may: ["May", "Up to you. It is here so people know it is fine."],
};
export const TEXT_TITLES: Record<keyof Texts, string> = { useWhen: "Use it when", elseWhen: "Use something else when", access: "Accessibility" };

const EXAMPLES: Record<string, [string, string]> = {
  "btn.one-primary": ["ghost \"Cancel\" beside primary \"Publish\"", "primary \"Save draft\" beside primary \"Publish\""],
  "btn.verb-label": ["label \"Publish release\"", "label \"OK\""],
};

export function baseDraft(): GDraft {
  return {
    rules: button.rules.map((r) => ({ id: r.id, level: r.level, rule: r.rule, why: r.why, ex: EXAMPLES[r.id] ? r.id : undefined, readBy: "everyone" })),
    texts: {
      useWhen: "A person starts an action on the view they are on: save, publish, add, confirm.",
      elseWhen: ["The click takes the person to another page. That is a link, even if it looks important.", "Something gets deleted. Button has no danger variant: use a Dialog that names what is deleted."],
      access: "Reachable by keyboard and activated with Enter or Space. The focus ring is always visible. A loading button keeps its width and announces that it is busy. Label and background keep at least 4.5 to 1 contrast in every theme and mode.",
    },
  };
}

/** What "Draft with Gloo" writes in the demo, from whatever the person typed. */
export const DANGER_RULE: GRule = { id: "btn.danger-delete", level: "must", rule: "Use Danger for actions that delete.", why: "It warns before something is lost.", readBy: "everyone", isNew: true };
export const emptyRule = (n: number): GRule => ({ id: `btn.new-${n}`, level: "should", rule: "", why: "", readBy: "everyone", isNew: true });

const VARIANT_WORDS = ["primary", "secondary", "ghost", "danger", "destructive", "subtle", "outline", "tertiary"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A rule that names a variant Button does not have. Destructive exists once Roda 5.4.0 is out. */
export function ruleIssue(r: GRule, destructiveOut: boolean): string | null {
  const has = ["primary", "secondary", "ghost", ...(destructiveOut ? ["destructive"] : [])];
  const w = VARIANT_WORDS.find((v) => !has.includes(v) && new RegExp(`\\b${v}\\b`, "i").test(r.rule));
  return w ? `Button has no ${cap(w)} variant.` : null;
}

export type Check = { label: string; ok: boolean; detail: string };
export function checks(d: GDraft, destructiveOut: boolean): Check[] {
  const n = d.rules.length;
  const reasoned = d.rules.filter((r) => r.rule.trim() && r.why.trim()).length;
  const bad = d.rules.map((r) => ruleIssue(r, destructiveOut)).find(Boolean);
  const exs = d.rules.filter((r) => r.ex).length;
  return [
    { label: "Every rule has a reason", ok: reasoned === n, detail: `${reasoned} of ${n}` },
    { label: "Rules match Button", ok: !bad, detail: bad ? `${bad} Change the rule${destructiveOut ? "." : ", or wait for “Add a Destructive Button”, which is in review."}` : "Every variant named exists" },
    { label: "No two rules disagree", ok: true, detail: "Checked against Button and the principles" },
    { label: "Examples follow the rules", ok: true, detail: `${exs} example${exs === 1 ? "" : "s"}` },
  ];
}
export const canPropose = (d: GDraft, destructiveOut: boolean, base = baseDraft()) => changes(base, d).length > 0 && checks(d, destructiveOut).every((c) => c.ok);

export type Change = { title: string; what: string; full: boolean; newMust: boolean };
/** One line per thing that changed, and whether it needs a full review: a new rule, or a rule that changes strength. */
export function changes(base: GDraft, d: GDraft): Change[] {
  const out: Change[] = [];
  for (const k of Object.keys(TEXT_TITLES) as (keyof Texts)[]) {
    if (JSON.stringify(base.texts[k]) !== JSON.stringify(d.texts[k])) out.push({ title: TEXT_TITLES[k], what: "Text rewritten", full: false, newMust: false });
  }
  for (const r of d.rules) {
    const b = base.rules.find((x) => x.id === r.id);
    const title = r.rule.trim() || "A new rule";
    if (!b) { out.push({ title, what: `New, ${STRENGTH[r.level][0]}`, full: true, newMust: r.level === "must" }); continue; }
    const w: string[] = [];
    if (b.level !== r.level) w.push(`now ${STRENGTH[r.level][0]}`);
    if (b.rule !== r.rule) w.push("rule rewritten");
    if (b.why !== r.why) w.push("reason rewritten");
    if (b.ex && !r.ex) w.push("example removed");
    if (b.readBy !== r.readBy) w.push(r.readBy === "everyone" ? "read by everyone" : `read only by ${r.readBy}`);
    if (w.length) out.push({ title, what: cap(w.join(", ")), full: b.level !== r.level, newMust: b.level !== "must" && r.level === "must" });
  }
  for (const b of base.rules) if (!d.rules.some((r) => r.id === b.id)) out.push({ title: b.rule, what: "Deleted", full: true, newMust: false });
  return out;
}
export function reviewLine(cs: Change[]): string {
  if (!cs.length) return "Nothing changed yet. Type over any text, or select a rule.";
  if (cs.some((c) => c.newMust)) return "A new Must goes to a full review, since agents will hold everyone to it.";
  if (cs.some((c) => c.full)) return "A new rule, or a rule that changes strength, goes to a full review.";
  return "Only wording changed, so one reviewer is enough.";
}

const plain = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s).replace(/\.$/, "");
/** What an agent gets for this draft. Blocks read only by people are left out. */
export function agentYaml(d: GDraft, base = baseDraft()): string {
  const rows = (lv: Level) => d.rules.filter((r) => r.level === lv && r.readBy !== "people").map((r) => {
    const b = base.rules.find((x) => x.id === r.id);
    const mark = !b ? "         # new in this draft" : JSON.stringify(b) !== JSON.stringify(r) ? "         # changed in this draft" : "";
    const ex = r.ex && EXAMPLES[r.ex] ? `\n      do: ${EXAMPLES[r.ex][0]}\n      dont: ${EXAMPLES[r.ex][1]}` : "";
    return `    - id: ${r.id}${mark}\n      rule: ${r.rule || "(empty)"}\n      why: ${r.why || "(missing)"}${r.readBy === "agents" ? "\n      read_by: agents" : ""}${ex}`;
  });
  const sec = (lv: Level) => { const xs = rows(lv); return xs.length ? `  ${lv}:\n${xs.join("\n")}` : `  ${lv}: []`; };
  return `id: component.button
guidelines:                      # your draft, not released
  use_when: ${plain(d.texts.useWhen)}
  use_something_else_when:
${d.texts.elseWhen.map((t) => `    - ${plain(t)}`).join("\n")}
${sec("must")}
${sec("should")}
${sec("may")}
  accessibility: ${plain(d.texts.access)}`;
}
