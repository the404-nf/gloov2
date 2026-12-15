// The agent side of the Button slice: the Checkout team agent, working with Rafa in Claude Code, proposes a Destructive Button over three days.
// Scripted replay of the MCP session, plus the pure rules the pages read. No server.
import { contrast, hex, type Mode } from "../lib/tokens.ts";

export const STEPS = [
  { k: "Connect", when: "Tue 14:02", hint: "The agent connects to Gloo for the first time." },
  { k: "Discover", when: "Tue 14:03", hint: "It looks for a destructive Button and reads what Roda says about Button." },
  { k: "First try", when: "Tue 14:05", hint: "It drafts a Destructive variant. Gloo blocks the draft." },
  { k: "Propose", when: "Tue 14:09", hint: "It fixes the draft, asks Rafa, and proposes. Now people see it." },
  { k: "Changes asked", when: "Wed 09:14", hint: "Ana asked for a change overnight. The agent learns it when Rafa opens a session." },
  { k: "Released", when: "Fri 10:02", hint: "Shipped in Roda 5.4.0. The agent swaps its placeholders." },
] as const;
export const LAST = STEPS.length - 1;

/** Story state. The session replay moves it forward; people act on the proposal in between. */
export type Story = { step: number; asked: boolean; roleOk: boolean; variantOk: boolean };
export const START: Story = { step: 3, asked: false, roleOk: false, variantOk: false };

/** Moving the replay to a step makes everything that happened by then true. Revision 2 renders
 *  differently in one cell, so an approval of the variant before it resets. */
export function reach(s: Story, step: number): Story {
  const n = Math.max(0, Math.min(LAST, step));
  if (n <= s.step) return s;
  if (n === LAST) return { step: n, asked: true, roleOk: true, variantOk: true };
  if (n >= 4) return { step: n, asked: true, roleOk: true, variantOk: false };
  return { ...s, step: n };
}
export const released = (s: Story) => s.step >= LAST;
export const merged = (s: Story) => s.variantOk && s.roleOk;
/** The variant uses the role, so it can only merge once the role is approved. */
export const canApproveVariant = (s: Story) => s.roleOk && s.step >= 4 && !s.variantOk;
/** Ana is asked to act while the variant waits on her and she hasn't already asked for changes. */
export const anaOwes = (s: Story) => s.step >= 3 && !released(s) && !s.variantOk && !(s.step === 3 && s.asked);

// ---------- the proposed role and its previews ----------
export type Part = "bg" | "hover" | "pressed" | "fg";
/** action.danger as the agent mapped it. Revision 2 changes Joga dark pressed from erro.300 to erro.400. */
export function danger(theme: string, mode: Mode, revised: boolean): Record<Part, string> {
  if (mode === "light") return { bg: "color.erro.600", hover: "color.erro.700", pressed: "color.erro.800", fg: "color.white" };
  const pressed = theme === "joga" && !revised ? "color.erro.300" : "color.erro.400";
  return { bg: "color.erro.300", hover: "color.erro.200", pressed, fg: "color.black" };
}
/** Worst label contrast across the three states. */
export function worstContrast(theme: string, mode: Mode, revised: boolean): number {
  const m = danger(theme, mode, revised);
  return Math.min(...(["bg", "hover", "pressed"] as const).map((s) => contrast(hex(m.fg, mode, theme), hex(m[s], mode, theme))));
}
/** How far pressed sits from hover, the thing Ana flagged. */
export const pressedVsHover = (theme: string, mode: Mode, revised: boolean) => {
  const m = danger(theme, mode, revised);
  return contrast(hex(m.hover, mode, theme), hex(m.pressed, mode, theme));
};

// ---------- the session, as the agent saw it ----------
// Rich text in Gloo's answers: ⟦h|heading⟧ ⟦k|id⟧ ⟦m|must or failure⟧ ⟦s|pass or code⟧ ⟦c|comment⟧ ⟦w|attention⟧ ⟦a|accent⟧
export type Line =
  | { t: "day"; text: string }
  | { t: "user"; text: string }
  | { t: "say"; text: string }
  | { t: "call"; fn: string; args: string; tokens: number }
  | { t: "res"; label: string; body: string; tone?: "bad" | "good" };

export type Run = { k: string; text: string };
export function parseRich(s: string): Run[] {
  const out: Run[] = []; const re = /⟦([a-z])\|([^⟧]*)⟧/g; let i = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(s))) { if (m.index > i) out.push({ k: "", text: s.slice(i, m.index) }); out.push({ k: m[1], text: m[2] }); i = m.index + m[0].length; }
  if (i < s.length) out.push({ k: "", text: s.slice(i) });
  return out;
}
export const tokensIn = (lines: Line[]) => lines.reduce((n, l) => n + (l.t === "call" ? l.tokens : 0), 0);
export const callsIn = (lines: Line[]) => lines.filter((l) => l.t === "call").length;
/** Calls and tokens from the first connect up to and including a step. */
export function sessionTotals(upTo: number) {
  const lines = T.slice(0, upTo + 1).flat();
  return { calls: callsIn(lines), tokens: tokensIn(lines) };
}

const HANDSHAKE = `⟦h|# Roda, by Ginga. Served by Gloo.⟧
You are ⟦a|Checkout team agent⟧, with Rafa Lima (frontend, Checkout).
Role: Contributor. You can read all of Roda, make drafts
and propose. You can't approve, merge or release.

⟦h|North star⟧
Roda makes every Ginga product feel like one product,
and work for everyone who uses it.

⟦h|Must, on every task⟧  ⟦c|(rule id · rule · why)⟧
⟦m|P1⟧ accessible    Meet WCAG 2.2 AA in every theme and mode.
                ⟦c|Why: every Ginga customer must be able to buy.⟧
⟦m|P2⟧ tokens-only   Use tokens, never raw values.
                ⟦c|Why: themes and modes only follow tokens.⟧
⟦m|P3⟧ no-copies     Don't rebuild a Roda component in product
                code. If it's missing, propose it.
                ⟦c|Why: copies drift and never get fixed.⟧
⟦m|P4⟧ people-decide Your changes are proposals. A person
                decides, always.

⟦h|How Roda is organised⟧
Principles 9 · Foundations 6 · Components 43 · Decisions 9
Themes: Ginga, Ginga Joga, Ginga Rua · Modes: light, dark
Every page has a type: component, token collection,
guideline, principle, decision, brand asset, agent or skill,
knowledge source. Ids read ⟦k|type/name⟧, e.g. ⟦k|component/button⟧.
Open proposals and decisions are readable by everyone,
people and agents.
Building UI anywhere, like a dashboard or a flow? Start at
⟦k|guideline/composition⟧, then patterns and components.

⟦h|Tools⟧
⟦k|gloo_find⟧(words)        names and types, no guessing
⟦k|gloo_get⟧(id)            one page, agent view
⟦k|gloo_draft⟧(changes)     private draft + checks, free
⟦k|gloo_propose⟧(draft)     opens a proposal for people
⟦k|gloo_ask⟧(question)      ask a maintainer, 2 a day
⟦k|gloo_log⟧(since)         what changed, decided, shipped

⟦h|For you now⟧
Nothing assigned.
When unsure, say what you'd do and ask Rafa.`;

export const T: Line[][] = [
  [
    { t: "day", text: "Tuesday 2 Dec" },
    { t: "user", text: "add a delete action to the saved cards list. use our design system" },
    { t: "say", text: "I'll connect to Roda through Gloo first, so I build this with your system and not around it." },
    { t: "call", fn: "connect", args: "gloo · mcp.gloo.example/ginga/roda", tokens: 412 },
    { t: "res", label: "Handshake, sent once on connect", body: HANDSHAKE },
  ],
  [
    { t: "call", fn: "gloo_find", args: '"button destructive delete danger"', tokens: 96 },
    { t: "res", label: "Matches by name and page type", body: `⟦k|component/button⟧      Button 2.4.0 · variants Primary,
                      Secondary, Ghost. ⟦w|No destructive variant.⟧
⟦k|decision/ddr-019⟧      Destructive actions confirm first
⟦k|pattern/confirm⟧       Confirm dialog
⟦c|Nothing named danger, delete or destructive in tokens.⟧
⟦c|No open proposal about a destructive Button.⟧` },
    { t: "call", fn: "gloo_get", args: '"component/button"', tokens: 688 },
    { t: "res", label: "Agent view of component/button", body: `⟦h|component/button · Button 2.4.0⟧
Owner: Ana Souza (Maintainer)
Use for: an action on this page. Not for: going somewhere
(use ⟦k|component/link⟧).
Variants: Primary, Secondary, Ghost
Props: variant, size (24|28|32|40, default 32),
leadingIcon, trailingIcon, loading, disabled

⟦h|Must⟧
⟦m|button.one-primary⟧  One Primary per view.
  ⟦c|Why: two primaries means no primary.⟧
⟦m|button.height⟧  Height comes from size, never custom.
  ⟦c|Why: forms and rows line up on it.⟧
⟦m|ddr-019⟧  Destructive actions confirm first.
  ⟦c|Why: deletes in Checkout can't be undone.⟧
⟦m|P1⟧ label 4.5:1, focus ring 3:1, every theme and mode

⟦h|Should⟧
⟦w|button.verb⟧  Labels start with a verb.
  ⟦c|Why: people scan for what will happen.⟧

⟦h|Tokens allowed here⟧ ⟦c|(usage context: control)⟧
action.*, text.*, border.*, radius.control, space.1 to 4

⟦h|Code⟧
web  ⟦s|import { Button } from "@ginga/roda"⟧
ios  ⟦s|RodaButton⟧     html  ⟦s|button.roda-btn⟧

Uses: Icon, Spinner · Used by 41 places` },
    { t: "say", text: "Roda has no destructive Button, and P3 says I shouldn't build one in the product. I'll draft one in Gloo instead." },
  ],
  [
    { t: "call", fn: "gloo_draft", args: 'new variant "destructive" on component/button', tokens: 231 },
    { t: "res", label: "Sent", body: `{ ⟦k|"object"⟧: ⟦s|"component/button"⟧,
  ⟦k|"add_variant"⟧: { ⟦k|"name"⟧: ⟦s|"destructive"⟧, ⟦k|"from"⟧: ⟦s|"Primary"⟧,
    ⟦k|"fill"⟧: { ⟦k|"default"⟧: ⟦s|"#D92D20"⟧, ⟦k|"hover"⟧: ⟦s|"#B42318"⟧,
              ⟦k|"pressed"⟧: ⟦s|"#912018"⟧ },
    ⟦k|"label"⟧: ⟦s|"text.on-primary"⟧ } }` },
    { t: "res", tone: "bad", label: "Gloo answered", body: `⟦m|BLOCKED⟧ · draft d_7Q2 stays private
⟦h|Nothing was proposed and nobody was notified.⟧
9 checks pass. 2 must rules fail.

⟦m|1 · P2 tokens-only⟧   at fill.default, .hover, .pressed
  got   #D92D20, #B42318, #912018
  why   Themes and modes only follow tokens.
  fix   No ⟦k|action.danger.*⟧ role exists. Add a token
        request to this draft (role lane: DesignOps
        decides, a decision record is written). The
        primitives erro.600 to erro.800 exist in all
        3 themes, so you can map to those.

⟦m|2 · component.variant-usage⟧   at variants.destructive
  got   no usage
  why   People and agents pick a variant by when to
        use it, not by how it looks.
  fix   Add use_for, not_for, one do and one don't.

⟦w|should · ddr-019⟧  link the confirm pattern in the
  variant's usage, so the rule travels with it.

Next: fix and call gloo_draft again. 4 drafts left today.` },
  ],
  [
    { t: "call", fn: "gloo_draft", args: "d_7Q2 + token request + usage", tokens: 402 },
    { t: "res", tone: "good", label: "Gloo answered", body: `⟦s|PASSES⟧ · draft d_7Q2 · 11 checks pass
Token request, role lane: ⟦k|action.danger⟧
  bg, hover, pressed, fg  mapped in 3 themes x 2 modes
Variant: Destructive, from Primary, label "Delete"
  usage, do, don't, link to ⟦k|pattern/confirm⟧
Contrast, worst pair: 5.1:1 (dark). Passes P1.
Ready to propose. A person reviews it.` },
    { t: "say", text: "The draft passes. Proposing it means a new colour role for all of Roda, which DesignOps has to approve. I'd also need to write why. Want me to propose it, with \"saved cards need a delete that reads as dangerous\" as the reason?" },
    { t: "user", text: "yes go" },
    { t: "call", fn: "gloo_propose", args: "d_7Q2, justification, confirmation: last 2 messages", tokens: 214 },
    { t: "res", tone: "good", label: "Gloo answered", body: `⟦s|PROPOSED⟧ · ⟦k|proposal/p-142⟧
"Add a Destructive Button" · with Rafa Lima
2 parts, decided separately:
  1 token role action.danger  → Leandro (DesignOps)
  2 Button variant            → Ana (Button maintainer)
Ana has room: in her queue now.
Leandro's queue is full: enters tomorrow 09:00.
Confirmation attached: your question and Rafa's
"yes go", 14:08, from this session.

⟦h|Meanwhile⟧
Don't ship a red button. Use Primary with
pattern/confirm, and mark the call site:
  ⟦s|// gloo:pending p-142⟧
Gloo tells you when p-142 changes, next time you connect.` },
    { t: "say", text: "Proposed as p-142. Until it ships, the delete uses Primary with a confirm dialog, marked so we can swap it later." },
  ],
  [
    { t: "day", text: "Wednesday 3 Dec" },
    { t: "user", text: "morning. carry on with the saved cards work" },
    { t: "call", fn: "connect", args: "gloo · mcp.gloo.example/ginga/roda", tokens: 471 },
    { t: "res", label: "Handshake. Only the last block changed", body: `⟦c|… same as yesterday …⟧

⟦h|For you now⟧
⟦w|proposal/p-142⟧  changes asked by Ana, 18:40 yesterday
  at  variants.destructive.fill.pressed (Joga, dark)
  "Pressed is barely different from hover here."
  Leandro approved the token role, 08:52.
  Ana's approval is still open.` },
    { t: "call", fn: "gloo_draft", args: "p-142: Joga dark pressed → erro.400", tokens: 164 },
    { t: "res", tone: "good", label: "Gloo answered", body: `⟦s|PASSES⟧ · revision 2 of p-142
Renders differently in Joga, dark only.
Ana re-reviews that one cell, not the whole thing.` },
    { t: "say", text: "Ana asked for a clearer pressed state in Joga dark. I changed that one value and sent it back to her." },
  ],
  [
    { t: "day", text: "Friday 5 Dec" },
    { t: "call", fn: "gloo_log", args: "since: last session", tokens: 212 },
    { t: "res", tone: "good", label: "What changed since Wednesday", body: `⟦h|Roda 5.4.0 released⟧ Thu 4 Dec, 16:00, by Leandro
  ⟦k|component/button⟧ 2.5.0  + Destructive variant
      ⟦c|yours, p-142, approved by Ana⟧
  ⟦k|token/action.danger⟧  new role, decision ddr-031
web  ⟦s|@ginga/roda@5.4.0⟧ · ios ships next week

⟦h|For you⟧
3 call sites in this repo carry // gloo:pending p-142.` },
    { t: "say", text: "Roda 5.4.0 has the Destructive Button. I've bumped @ginga/roda and replaced the 3 placeholders with <Button variant=\"destructive\">, keeping the confirm dialog. iOS gets it next week, so the iOS app keeps Primary for now." },
  ],
];

/** What people saw in Gloo at each step. [who, what, detail, time] */
export type GlooEvent = { who: "agent" | "lint" | "gloo" | "ana" | "leandro"; what: string; detail?: string; time: string };
export const GLOO: { title: string; events: GlooEvent[]; quiet?: string; link?: [string, string] }[] = [
  { title: "A new agent on the team", quiet: "Connecting goes to the record. Nobody was notified.", link: ["Open Team", "/team"],
    events: [{ who: "agent", what: "connected for the first time", detail: "Contributor, working with Rafa Lima", time: "14:02" }] },
  { title: "Button, Agents view", quiet: "Reading is not news either.", link: ["Open Button", "/components/button"],
    events: [{ who: "agent", what: "read Button and ddr-019", detail: "Button now shows Read by 4 agents today", time: "14:03" }] },
  { title: "Nothing new, on purpose", quiet: "The blocked draft stays with the agent. It never reaches Proposals, the record or anyone's queue. If the agent gives up, Rafa sees one line with the reason.",
    events: [] },
  { title: "Proposal p-142 opens", link: ["Open p-142", "/proposals/p-142"], events: [
    { who: "agent", what: "proposed Add a Destructive Button", detail: "Confirmed by Rafa in the session, 14:08", time: "14:09" },
    { who: "lint", what: "ran the checks", detail: "11 pass. Worst contrast 5.1:1, in dark", time: "14:09" },
    { who: "gloo", what: "split it by who decides", detail: "Role to Leandro, DesignOps. Variant to Ana", time: "14:09" }] },
  { title: "Revision 2, one cell to re-review", link: ["Open p-142", "/proposals/p-142"], events: [
    { who: "ana", what: "asked for a change on Joga, dark", detail: "Pressed is barely different from hover here.", time: "Tue 18:40" },
    { who: "leandro", what: "approved the token role", detail: "Decision ddr-031 accepted with one edit", time: "08:52" },
    { who: "agent", what: "sent revision 2", detail: "Pressed, Joga dark, erro.300 to erro.400", time: "09:16" }] },
  { title: "Released in Roda 5.4.0", link: ["Open Roda 5.4.0", "/releases/5.4.0"], events: [
    { who: "ana", what: "approved the variant", time: "Wed 11:20" },
    { who: "leandro", what: "released Roda 5.4.0", detail: "Button 2.5.0 and action.danger", time: "Thu 16:00" },
    { who: "agent", what: "read the log and replaced 3 pending markers", detail: "checkout-web, web only. iOS keeps Primary until next week", time: "Fri 10:02" }] },
];
