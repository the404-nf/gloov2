// The record (handoff 11): one record for the whole of Roda. Nobody can edit or delete a line.
// The lines of the three-day story are derived from the story and review state, so the record says
// what the proposal pages say happened. Times come from story.ts; the rest is demo content.
import { released as storyReleased, type Story } from "../agent/story.ts";
import { hasConflict, nextReleaseOf, type Proposal, type Review } from "../review/store.ts";

export type Who = "people" | "agents" | "integrations";
export type RecOpen = { changed: string; from?: [string, string | undefined, string]; released?: [string, string | undefined]; reason?: string; undo?: boolean };
import type { RecAdd } from "./team.ts";
import { hay, norm } from "../i18n/t.ts";
export type RecLine = {
  id: string; day: string; time: string; by: string; kind: Who; line: string; keys?: string; override?: boolean;
  open?: RecOpen;
  /** For the agent projection: what it is about, and the fields an agent gets. */
  about?: string[]; agent?: { by: string; did: string; what: string; extra?: string[] };
};

export const TODAY = "2026-12-08";

/** Role changes and removals made in Team (handoff 12), newest first. They are not proposals, so they carry a reason and no undo. */
export const teamLines = (adds: RecAdd[]): RecLine[] => [...adds].reverse().map((a) => ({
  id: a.id, day: TODAY, time: a.time, by: a.by, kind: "people", line: a.line, keys: `team role ${a.reason}`,
  open: { changed: a.changed, reason: a.reason, from: ["Team", "/team", "not a proposal. An Owner did it, with a reason"] },
  agent: { by: a.by, did: a.line.startsWith("Removed") ? "removed_person" : "changed_role", what: `# ${a.line.toLowerCase()}` },
}));
const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dayLabel(day: string, today = TODAY) {
  if (day === today) return "Today";
  // The prototype's story runs on a calendar where Thursday is 4 Dec (as in the release pages), which is 2025's.
  const d = new Date("2025" + day.slice(4) + "T12:00:00Z");
  return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
}

const P142 = "Add a Destructive Button";
const AGENT = "Checkout team agent";
const byId: Record<string, string> = { Leandro: "person.leandro", "Ana Lima": "person.ana-lima", "Marco Dias": "person.marco-dias", [AGENT]: "agent.checkout-team", Figma: "integration.figma", "Docs agent": "agent.docs" };

/** Every line in the record as the prototype stands, newest first. */
export function recordOf(p: Proposal, r: Review, s: Story): RecLine[] {
  const nx = nextReleaseOf(p, r);
  const out54 = storyReleased(s);
  const out53 = nx.kind !== "" && (r.released || out54);
  const early = r.released && !!r.releaseWhy;
  const resolver = r.resolvedBy === "ana" ? "Ana Lima" : "Leandro";
  const p142: RecOpen = { changed: "Button, a new Destructive variant, and the color role action.danger.", from: [P142, "/proposals/p-142", `proposed by the ${AGENT}, with Rafa Lima`], released: out54 ? ["Roda 5.4.0", "/releases/5.4.0"] : undefined, undo: true };
  const hover: RecOpen = { changed: `Button ${nx.btn?.ver ?? "2.4.0"}. The hover fill of Secondary and Ghost.`, from: [p.name, "/proposals/current", "proposed by Leandro"], released: out53 ? [`Roda ${nx.v}`, "/releases/" + nx.v] : undefined, undo: true };
  const L: (RecLine | false)[] = [
    { id: "kb-sync", day: TODAY, time: "09:40", by: "Leandro", kind: "people", line: "Synced “Customer research 2026”. Nothing had changed.", keys: "knowledge notion sync",
      open: { changed: "Nothing. The source matched the last version, so no new version was made.", from: ["Customer research 2026", "/ai-assets/knowledge/customer-research-2026", "a knowledge source looked after by Marta Reis"] } },
    out54 && { id: "rel-540", day: "2026-12-04", time: "16:00", by: "Leandro", kind: "people", line: "Released Roda 5.4.0", keys: "release destructive", about: ["component.button"],
      open: { changed: "Button 2.5.0, with a Destructive variant, and the color role action.danger.", released: ["Roda 5.4.0", "/releases/5.4.0"] },
      agent: { by: "Leandro", did: "released", what: "roda 5.4.0            # button 2.5.0, a Destructive variant" } },
    { id: "override", day: "2026-12-04", time: "11:30", by: "Marco Dias", kind: "people", override: true, line: "Overrode “One primary button per view” on a Checkout screen", keys: "override principle one primary", about: ["component.button", "principle.one-primary"],
      open: { changed: "One Checkout screen keeps two primary buttons. The rule still holds everywhere else.", reason: "Legal asked for “Accept the terms” and “Pay now” to look the same on the payment step, until the review on 18 Dec.", from: ["One primary action per view", "/principles/one-primary", "a principle"] },
      agent: { by: "Marco Dias", did: "overrode", what: "rule.btn.one-primary   # one checkout screen, with a reason" } },
    out53 && !early && { id: "rel-53", day: "2026-12-04", time: "10:00", by: "Leandro", kind: "people", line: `Released Roda ${nx.v}`, keys: "release " + nx.inc.map((i) => i.title).join(" "), about: nx.btn ? ["component.button"] : [],
      open: { changed: nx.inc.map((i) => i.title).join(". ") + ".", released: [`Roda ${nx.v}`, "/releases/" + nx.v] },
      agent: { by: "Leandro", did: "released", what: `roda ${nx.v}            # ${nx.btn ? `button ${nx.btn.ver}, stronger hover` : "no button change"}` } },
    early && { id: "rel-53", day: "2026-12-03", time: "17:30", by: "Leandro", kind: "people", line: `Released Roda ${nx.v} early, with a reason`, keys: "release early " + (r.releaseWhy ?? ""), about: nx.btn ? ["component.button"] : [],
      open: { changed: nx.inc.map((i) => i.title).join(". ") + ".", reason: r.releaseWhy, released: [`Roda ${nx.v}`, "/releases/" + nx.v] },
      agent: { by: "Leandro", did: "released", what: `roda ${nx.v}            # early: ${r.releaseWhy}` } },
    r.approved && { id: "ok-hover", day: "2026-12-03", time: "17:12", by: "Ana Lima", kind: "people", line: `Approved “${p.name}”`, keys: "button hover approve", about: ["component.button"], open: hover,
      agent: { by: "Ana Lima", did: "approved", what: "proposal." + p.id, extra: ["changed: [button.secondary.fill.hover, button.ghost.fill.hover]"] } },
    !!r.conflict && { id: "conflict", day: "2026-12-03", time: "16:40", by: resolver, kind: "people", keys: "conflict figma ghost hover button", about: ["component.button"],
      line: r.conflict === "keep" ? "Kept the proposal over the Figma change on Ghost hover" : r.conflict === "figma" ? "Took Marta Reis’s Figma value for Ghost hover" : "Asked Leandro and Marta Reis to agree on Ghost hover",
      open: { changed: r.conflict === "keep" ? "Ghost hover keeps the value in the proposal." : r.conflict === "figma" ? "Ghost hover takes the value from Figma." : "Nothing yet. Both values wait on Leandro and Marta.", from: [p.name, "/proposals/current", "proposed by Leandro"] },
      agent: { by: resolver, did: "resolved_conflict", what: "", extra: [r.conflict === "figma" ? "kept: figma sync, with person.marta-reis" : `kept: proposal.${p.id}`, r.conflict === "figma" ? `over: proposal.${p.id}` : "over: figma sync, with person.marta-reis"] } },
    hasConflict(p) && { id: "figma", day: "2026-12-03", time: "14:21", by: "Figma", kind: "integrations", line: "Proposed 4 changes from one sync, with Marta Reis", keys: "figma sync library button ghost", about: ["component.button"],
      open: { changed: "4 changes from the Roda Components library. One of them, Ghost hover, meets a proposal in review.", from: ["Figma library", "/integrations", "synced by Marta Reis"], undo: true },
      agent: { by: "Figma", did: "proposed", what: "figma sync, with person.marta-reis   # 4 changes, 1 conflict" } },
    { id: "hover", day: "2026-12-03", time: "14:02", by: "Leandro", kind: "people", line: `Proposed “${p.name}” from Canvas`, keys: "button hover propose canvas", about: ["component.button"], open: { ...hover, undo: false },
      agent: { by: "Leandro", did: "proposed", what: "proposal." + p.id } },
    s.variantOk && { id: "ok-142", day: "2026-12-03", time: "11:20", by: "Ana Lima", kind: "people", line: `Approved “${P142}”`, keys: "button variant destructive approve", about: ["component.button"], open: p142,
      agent: { by: "Ana Lima", did: "approved", what: "proposal.add-a-destructive-button", extra: ["proposed_by: agent.checkout-team, with person.rafa-lima"] } },
    { id: "typos", day: "2026-12-03", time: "09:30", by: "Docs agent", kind: "agents", line: "Fixed 2 typos in the Menu guidelines, for Marta Reis. Applied with notice.", keys: "small change menu guidelines typo",
      open: { changed: "Two words in the Menu guidelines. Nothing else.", from: ["Menu", undefined, "a small change the Docs agent may apply, with notice to Marta Reis"], undo: true } },
    s.step >= 4 && { id: "rev2", day: "2026-12-03", time: "09:16", by: AGENT, kind: "agents", line: `Sent revision 2 of “${P142}”, with Rafa Lima`, keys: "button variant destructive revision joga dark", about: ["component.button"], open: { ...p142, undo: false },
      agent: { by: AGENT, did: "revised", what: "proposal.add-a-destructive-button   # pressed, joga dark, erro.300 to erro.400" } },
    s.roleOk && { id: "role", day: "2026-12-03", time: "08:52", by: "Leandro", kind: "people", line: "Approved the color role “action.danger”", keys: "token role danger approve", about: ["token.action.danger"],
      open: { changed: "A new color role, action.danger, mapped in every theme. Decision ddr-031.", from: [P142, "/proposals/p-142", `proposed by the ${AGENT}, with Rafa Lima`], released: out54 ? ["Roda 5.4.0", "/releases/5.4.0"] : undefined, undo: true } },
    s.asked && { id: "asked", day: "2026-12-02", time: "18:40", by: "Ana Lima", kind: "people", line: `Asked for a change on “${P142}”, Joga dark`, keys: "button variant destructive change joga dark", about: ["component.button"],
      open: { changed: "Nothing yet. Pressed is barely different from hover in Joga dark.", from: [P142, "/proposals/p-142", `proposed by the ${AGENT}, with Rafa Lima`] },
      agent: { by: "Ana Lima", did: "asked_for_changes", what: "proposal.add-a-destructive-button" } },
    s.step >= 3 && { id: "p142", day: "2026-12-02", time: "14:09", by: AGENT, kind: "agents", line: `Proposed “${P142}”, with Rafa Lima`, keys: "button variant destructive propose", about: ["component.button"], open: { ...p142, undo: false },
      agent: { by: AGENT, did: "proposed", what: "proposal.add-a-destructive-button", extra: ["with: person.rafa-lima"] } },
    { id: "connect", day: "2026-12-02", time: "14:02", by: AGENT, kind: "agents", line: "Connected to Roda, with Rafa Lima", keys: "connect mcp agent",
      open: { changed: "A new Contributor on the team, working with Rafa Lima. Nobody was notified.", from: [AGENT, "/team/session", "connected through MCP from Claude Code"] } },
  ];
  return L.filter((x): x is RecLine => !!x);
}

/** Older lines, shown under "Older". From the Activity tabs of Button and the people. */
export const older: RecLine[] = [
  { id: "o-menu", day: "2026-11-28", time: "15:10", by: "Ana Lima", kind: "people", line: "Approved “Menu, keyboard order of items”", keys: "menu keyboard approve" },
  { id: "o-dialog", day: "2026-11-21", time: "11:05", by: "Ana Lima", kind: "people", line: "Proposed “Dialog, a wider size for forms”", keys: "dialog propose" },
  { id: "o-rel", day: "2026-11-18", time: "10:00", by: "Leandro", kind: "people", line: "Released Button 2.3.0. The focus ring moves to Info blue.", keys: "release button focus ring", about: ["component.button"],
    agent: { by: "Leandro", did: "released", what: "button 2.3.0          # focus ring to info blue" } },
  { id: "o-icon", day: "2026-11-14", time: "16:30", by: "Ana Lima", kind: "people", line: "Approved “Icon-only buttons need a name”", keys: "button icon name approve", about: ["component.button"],
    agent: { by: "Ana Lima", did: "approved", what: "proposal.icon-only-buttons-need-a-name" } },
  { id: "o-over", day: "2026-11-12", time: "12:00", by: "Ana Lima", kind: "people", override: true, line: "Overrode “One primary button per view” on Settings", keys: "override principle one primary settings", about: ["component.button"],
    agent: { by: "Ana Lima", did: "overrode", what: "rule.btn.one-primary   # settings, with a reason" } },
  { id: "o-radius", day: "2026-11-02", time: "09:00", by: "Figma", kind: "integrations", line: "Proposed 1 change from one sync, with Marta Reis", keys: "figma sync corner radius button", about: ["component.button"],
    agent: { by: "Figma", did: "proposed", what: "figma sync, with person.marta-reis   # corner radius 6 to 8" } },
];

export function findRecord(list: RecLine[], q: string, who: Who | "all") {
  const t = norm(q.trim());
  return list.filter((l) => (who === "all" || l.kind === who) && (!t || hay(l.by, l.line, l.keys ?? "").includes(t)));
}
/** Lines by day, newest first. A day with no visible line is left out. */
export function byDay(list: RecLine[], today = TODAY) {
  const days = [...new Set(list.map((l) => l.day))].sort().reverse();
  return days.map((d) => ({ day: d, label: dayLabel(d, today), lines: list.filter((l) => l.day === d).sort((a, b) => b.time.localeCompare(a.time)) }));
}

/** What an agent gets when it asks what happened to something. */
export function recordYaml(list: RecLine[], about = "component.button", since = "2026-12-01", shown = 5) {
  const all = list.filter((l) => l.agent && l.about?.includes(about)).sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
  const recent = all.filter((l) => l.day >= since);
  const head = recent.slice(0, shown);
  const more = all.length - head.length;
  return `ask: gloo_record about=${about} since=${since}
entries:
${head.map((l) => {
    const a = l.agent!;
    return `  - at: ${l.day}T${l.time}\n    by: ${byId[a.by] ?? a.by}\n    did: ${a.did}${a.what ? `\n    what: ${a.what}` : ""}${(a.extra ?? []).map((x) => `\n    ${x}`).join("")}`;
  }).join("\n")}${more > 0 ? `\nmore: ${more} older entries, ask with before=${head[head.length - 1]?.day ?? since}` : ""}`;
}
