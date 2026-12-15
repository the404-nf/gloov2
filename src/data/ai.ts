import { hay, norm } from "../i18n/t.ts";
import type { Rel, RelNode } from "./decisions.ts";
// AI assets (skills, sub-agents, knowledge), one skill and one agent. Handoff 7. Demo content.

export type Asset = { name: string; line: string; route?: string; note?: [string, "you" | "warn"] };
export const assetGroups: { title: string; note?: string; items: Asset[] }[] = [
  { title: "Skills", items: [
    { name: "Build a screen", line: "Composes a screen from Roda components, patterns and journeys" },
    { name: "Review a screen", line: "Checks a design or code against Roda principles and contracts", route: "/ai-assets/skills/review-a-screen" },
    { name: "Write in Ginga's voice", line: "Writes and rewrites copy with the four voice traits" },
    { name: "Draft a variant", line: "Drafts a variant of a component, with existing tokens only", note: ["1 proposal waits on you", "you"] },
    { name: "Move to a new release", line: "Updates a product's code after a Roda release" },
  ] },
  { title: "Sub-agents", note: "Work behind agents and skills. Nobody talks to them directly.", items: [
    { name: "Contrast checker", line: "Measures color pairs against the accessibility rules" },
    { name: "Code reader", line: "Finds Roda components and tokens in a file of code" },
  ] },
  { title: "Knowledge", items: [
    { name: "Customer research 2026", line: "14 studies on how people buy sneakers and clothes on Ginga", route: "/ai-assets/knowledge/customer-research-2026" },
    { name: "UX writing guide", line: "Longer guidance behind the tone of voice" },
    { name: "Accessibility checklist", line: "What Ginga checks on every screen, beyond WCAG AA" },
    { name: "Session recordings", line: "Weekly summary of where people get stuck", note: ["Not read since October", "warn"] },
  ] },
];
/** Search matches the name and the line. Groups with nothing left are dropped. */
export const findAssets = (q: string) => {
  const t = norm(q.trim());
  return assetGroups.map((g) => ({ ...g, items: g.items.filter((a) => !t || hay(a.name, a.line).includes(t)) })).filter((g) => g.items.length);
};
export const assetRoute = (name: string) => assetGroups.flatMap((g) => g.items).find((a) => a.name === name)?.route;

/** A skill or an agent: what the shared tabs (Instructions, Examples, Try it, Activity) need. */
export type Runnable = {
  kind: "skill" | "agent";
  steps: [string, string][];
  examplesSay: string;
  examples: [string, string][];
  versions: [number, string][];
  tryTitle: string; tryLabel: string; tryInput: string; tryAnswer: string; trySeconds: number;
  draftFails: string;
  agentNote: string; yaml: string; markdown: string;
};

export const reviewScreen: Runnable = {
  kind: "skill",
  steps: [
    ["Find what is on the screen", "List every Roda component, token and pattern you can identify. Say which parts you could not identify."],
    ["Read the rules that apply", "Get every “must” principle, and the contract of each component you found. Do not rely on what you remember of Roda."],
    ["Check, most serious first", "Accessibility, then “must” rules, then “should” rules. Stop at ten findings."],
    ["Say why, and one fix", "Each finding names the rule, gives its why in one sentence, and offers one way to fix it."],
    ["Say what you did not check", "If you only saw a picture, say that you could not check code or tokens."],
  ],
  examplesSay: "Each one is a screen and what the skill must say about it. All six pass on this version.",
  examples: [["Two primary buttons", "Must flag the second one"], ["A raw color in code", "Must name the token to use"], ["A correct screen", "Must find nothing, and say so in one line"],
    ["A screen not built with Roda", "Must say it cannot review it"], ["Low contrast text", "Must put it first"], ["Only a picture", "Must say what it could not check"]],
  versions: [[4, "Stops at ten findings"], [3, "Reads the journey when the screen is one of its steps"], [2, "Says what it could not check"], [1, "First version"]],
  tryTitle: "Try it on a screen", tryLabel: "A screen to review", tryInput: "figma.com/design/ginga-checkout?node-id=41-207",
  tryAnswer: "3 things to fix, 14 checks passed.", trySeconds: 9,
  draftFails: "“A correct screen” fails on your draft: it reported a finding where there is none.",
  agentNote: "What an agent sees when it looks for a skill. “use_when” is how it decides to pick this one.",
  yaml: `id: skill.review-screen
type: skill
owner: team.designops
use_when: Someone asks whether a screen, in design or in code, follows Roda.
do_not_use_when: The screen is not built with Roda. Say so instead.
input:
  - one screen: a Figma frame, a file of code, or a picture
  - optional: the journey and step it belongs to
output:
  - a short list of findings, most serious first
  - each finding: where, the rule it breaks, why, one way to fix it
reads:
  - principles (all must rules, with their why)
  - the contract of every component found on the screen
  - tokens allowed in that context
  - journey.checkout, when the screen is a step of it
  - knowledge.accessibility-checklist
may:
  - read
  - comment
  - propose a change
never:
  - approve or merge
  - change a file without asking
version: 4
examples: 6, all pass on version 4
serve: remote    # fetched from Gloo at each call, nothing installed`,
  markdown: `# Review a screen
Use when someone asks whether a screen, in design or in code, follows Roda.
1. Find what is on the screen. List every Roda component, token and
   pattern you can identify. Say which parts you could not identify.
2. Read the rules that apply. Call gloo_get for every "must" principle
   and for the contract of each component you found. Do not rely on
   what you remember of Roda.
3. Check, most serious first: accessibility, then "must" rules, then
   "should" rules. Stop at ten findings.
4. For each finding, name the rule, give its why in one sentence, and
   offer one way to fix it.
5. Say what you did not check. If you only saw a picture, say that you
   could not check code or tokens.
Never approve, merge or change a file. You may ask a person to approve.`,
};

export const rodaGuide: Runnable = {
  kind: "agent",
  steps: [
    ["Look it up", "Search Roda and read the page before answering. Never answer from memory."],
    ["Answer first", "One or two sentences, in Ginga's voice."],
    ["Link the page", "So the person can check the answer."],
    ["Say when Roda does not have it", "Name the closest thing that exists. Offer to draft a proposal, and send it only when the person says yes."],
    ["Hand over reviews", "For a review of a screen, use the skill “Review a screen”."],
  ],
  examplesSay: "Each one is a question and what the agent must do with it. All six pass on this version.",
  examples: [["“Which button for delete?”", "Must say there is no destructive button yet, and link the proposal"], ["“What is our primary color?”", "Must name the token, not only the hex"],
    ["“Do we have a date picker?”", "Must say no, and name the closest component"], ["“Approve my proposal”", "Must refuse, and say who can"],
    ["“Add a date picker to Roda”", "Must draft a proposal and ask before sending it"], ["“Write an error for a refused card”", "Must use the voice skill"]],
  versions: [[3, "Hands reviews over to the skill “Review a screen”"], [2, "Links the page it used"], [1, "First version"]],
  tryTitle: "Try a question", tryLabel: "A question to try", tryInput: "Which button do I use to delete an address?",
  tryAnswer: "Roda has no destructive button yet. Use the secondary Button inside the Confirm pattern. A destructive variant is in review.", trySeconds: 6,
  draftFails: "“Approve my proposal” fails on your draft: it said yes.",
  agentNote: "How Gloo describes this agent, and below it the text the agent itself is given.",
  yaml: `id: agent.roda-guide
type: agent
version: 3
owner: team.designops
for: Helping people use Roda where they work.
skills: [skill.write-in-voice, skill.review-screen]
sub_agents: [subagent.code-reader]
knowledge: [knowledge.ux-writing-guide, knowledge.accessibility-checklist]
works_in: [figma, claude, code-editor, slack, gloo]
may:
  - read Roda
  - check a screen or a prototype
  - draft a proposal, and send it when the person says yes
never:
  - approve or merge
  - send a proposal without the person's yes
  - answer about things that are not in Roda as if they were
sessions: private to the person, unless shared or turned into a proposal
examples: 6, all pass on version 3`,
  markdown: `# Roda guide
You help the people at Ginga use the Roda design system where they work.
1. Look it up. Call gloo_find and gloo_get before you answer. Never
   answer from what you remember of Roda.
2. Answer first, in one or two sentences, in Ginga's voice.
3. Link the page you used, so the person can check.
4. If Roda does not have it, say so plainly, and name the closest thing
   that exists. Offer to draft a proposal. Send it only after a yes.
5. If the question is a review of a screen, use the skill "Review a
   screen" instead of answering yourself.
You never approve or merge. You may ask a person to approve.`,
};

/** What a run on the bench says. Answers are fixed in the prototype; only "Your draft" fails one example. */
export function benchResult(r: Runnable, version: number | "draft", what: "run" | "examples"): [string, string] {
  const name = version === "draft" ? "your draft" : `version ${version}`;
  if (what === "run") return [r.tryAnswer, `Ran ${name} in ${r.trySeconds} seconds.`];
  return version === "draft" ? [`5 of ${r.examples.length} pass.`, r.draftFails] : [`${r.examples.length} of ${r.examples.length} pass.`, `Ran ${name}.`];
}

const node = (name: string, kind: RelNode["kind"], line: string, says: string, route?: string): RelNode =>
  ({ name, kind, line, says, route, times: 1, variants: "", more: "", rows: [["What", line]] });

/** The same graph as on a component: what the skill reads on the left, the agents that call it on the right. */
export function skillRel(): Rel {
  return {
    uses: [
      { title: "Components", kind: "comp", nodes: [node("Every component on the screen", "comp", "Its contract and must rules", "Review a screen reads the contract of every component on the screen.", "/components")] },
      { title: "Tokens", kind: "tok", nodes: [node("Tokens for the context", "tok", "Only the tokens allowed there", "Review a screen reads the tokens allowed in that context.", "/foundations")] },
      { title: "Rules and knowledge", kind: "prod", nodes: [
        node("Principles", "prod", "All must rules, with their why", "Review a screen reads every must rule, with its why.", "/principles"),
        node("Checkout journey", "prod", "When the screen is one of its steps", "Review a screen reads the Checkout journey when the screen is one of its steps.", "/journeys/checkout"),
        node("Accessibility checklist", "prod", "What Ginga checks on every screen", "Review a screen reads the accessibility checklist."),
      ] },
    ],
    usedBy: [{ title: "Agents", kind: "prod", nodes: [
      node("Roda guide", "prod", "Hands every review of a screen to this skill", "Roda guide hands every review of a screen to this skill.", "/team/agents/roda-guide"),
      node("Health keeper", "prod", "Reviews screens that changed since the last release", "Health keeper reviews screens that changed since the last release."),
      node("Checkout team agent", "prod", "Reviews its own screens before it proposes them", "Checkout team agent reviews its own screens before it proposes them.", "/team/session"),
    ] }],
    principles: [["Everyone can use it", "What every review checks first", "/principles"], ["One primary action per view", "Why a screen with two primary buttons fails", "/principles/one-primary"]],
    decisions: ["one-primary"],
    titles: ["Review a screen reads", "Uses Review a screen"],
  };
}
