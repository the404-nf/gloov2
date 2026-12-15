// People, agents and roles (handoff 12). A role is one of four names, never a table of permissions.
// Changing a role and removing a person are not proposals: an Owner does them, with a reason, and they go on the record.
import { agents as baseAgents, people as basePeople, type Member, type Role } from "./system.ts";

export const ROLES: Role[] = ["Reader", "Contributor", "Maintainer", "Owner"];
export const ROLE_LINE: Record<Role, string> = {
  Reader: "Reads everything, and can ask Gloo.",
  Contributor: "Reads everything, and proposes changes.",
  Maintainer: "Proposes changes, and approves proposals.",
  Owner: "Approves anything, releases Roda, and changes roles.",
};
export const AREAS = ["Foundations", "Components", "Patterns", "Brand", "AI assets"] as const;
export type Area = (typeof AREAS)[number];
export type Reach = "reads" | "role";

export type Invite = { email: string; role: Role; parts?: Record<Area, Reach>; comps?: string[]; /** Where the invite is to. Team shows only Roda. */ di?: "Roda" | "Backstage" };
export type Joined = { name: string; email: string; role: Role };
export type AddedAgent = { name: string; line: string; team: string; connected: boolean };
export type RecAdd = { id: string; time: string; by: string; line: string; reason: string; changed: string };
export type TeamState = { invites: Invite[]; roles: Record<string, Role>; removed: string[]; looks: Record<string, string>; agents: AddedAgent[]; record: RecAdd[]; joined: Joined[] };
export const emptyTeam = (): TeamState => ({ invites: [], roles: {}, removed: [], looks: {}, agents: [], record: [], joined: [] });

/** Emails typed into the field: a comma, a space or Enter ends one. Only plausible addresses become chips. */
export const isEmail = (s: string) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(s.trim());
export function splitEmails(text: string): { chips: string[]; rest: string } {
  const parts = text.split(/[,;\s]+/);
  const rest = /[,;\s]$/.test(text) ? "" : parts.pop() ?? "";
  return { chips: parts.map((p) => p.trim().toLowerCase()).filter(isEmail), rest };
}
export const sendLabel = (n: number) => (n <= 1 ? "Send invite" : `Send ${n} invites`);

const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** "Contributor", or "Maintainer of Input and Select" when parts were chosen. */
export function inviteRoleLine(i: Invite): string {
  if (!i.parts) return i.role;
  const got = AREAS.filter((a) => i.parts![a] === "role").flatMap((a) => (a === "Components" && i.comps?.length ? i.comps : [a]));
  return got.length ? `${i.role} of ${andList(got)}` : "Reader";
}

/** The team as it stands: the seed, with roles changed, people removed, and what they looked after passed on. */
export function teamOf(t: TeamState): Member[] {
  const joined: Member[] = (t.joined ?? []).map((j) => ({ name: j.name, role: j.role, looks: "", tools: "" }));
  return [...basePeople, ...joined].filter((p) => !t.removed.includes(p.name)).map((p) => ({ ...p, role: t.roles[p.name] ?? p.role, looks: t.looks[p.name] ?? p.looks }));
}
export const agentsOf = (t: TeamState): Member[] => [...baseAgents, ...t.agents.map((a) => ({ name: a.name, looks: a.line, tools: "", agent: true, pending: !a.connected, team: a.team }))];
export const owners = (team: Member[]) => team.filter((p) => p.role === "Owner").map((p) => p.name);

const first = (n: string) => n.split(" ")[0];
/** One sentence of consequence for a new role. The button is off for the current role, and when Roda would lose its last Owner. */
export function roleChange(p: Member, to: Role, team: Member[]): { line: string; ok: boolean } {
  const n = first(p.name);
  const looks = p.looks ? andList(p.looks.split(", ")) : "";
  if (to === p.role) return { line: `This is ${n}'s role today. Nothing changes.`, ok: false };
  if (p.role === "Owner" && owners(team).length === 1) return { line: `${n} is the only Owner. Roda always keeps at least one, so make someone else an Owner first.`, ok: false };
  const back = looks && (to === "Reader" || to === "Contributor") ? ` ${looks} go${p.looks.includes(",") ? "" : "es"} back to the Owners until someone else looks after ${p.looks.includes(",") ? "them" : "it"}.` : "";
  const keep = looks && (to === "Maintainer" || to === "Owner") ? ` ${n} keeps ${looks}.` : "";
  const what: Record<Role, string> = {
    Reader: `As a Reader, ${n} can read everything and ask Gloo.`,
    Contributor: `As a Contributor, ${n} can propose changes${p.role === "Maintainer" || p.role === "Owner" ? " and no longer approves" : ""}.`,
    Maintainer: `As a Maintainer, ${n} can propose changes and approve proposals on what ${n} looks after.`,
    Owner: `As an Owner, ${n} can approve anything, release Roda and change roles.`,
  };
  return { line: what[to] + back + keep, ok: true };
}

/** Drafts a person holds, by name. Demo content. */
export const DRAFTS: Record<string, number> = { "Marta Reis": 3, "Ana Lima": 2, "Leandro Gravallos": 1 };
export const OWNERS_FOR_NOW = "The Owners, for now";
export type Leave = { looks?: string; owner?: string; drafts?: string };
/** The rows of "Remove ... from Roda": only what applies to the person, each with who it can pass to. */
export function leaveRows(p: Member, team: Member[]) {
  const rank = (x: Member) => (x.role === "Maintainer" ? 0 : 1);
  const others = team.filter((x) => x.name !== p.name && (x.role === "Owner" || x.role === "Maintainer")).sort((a, b) => rank(a) - rank(b)).map((x) => x.name);
  const otherOwners = owners(team).filter((x) => x !== p.name);
  const rows: { key: keyof Leave; label: string; verb: string; options: string[] }[] = [];
  if (p.looks) rows.push({ key: "looks", label: p.looks.includes(",") ? andList(p.looks.split(", ")) : p.looks, verb: "Looked after by", options: [...others, OWNERS_FOR_NOW] });
  if (p.role === "Owner") {
    const maint = team.filter((x) => x.role === "Maintainer");
    const to = (maint.length ? maint : team.filter((x) => x.name !== p.name && x.role !== "Owner")).map((x) => x.name);
    const nobody = otherOwners.length ? [`Nobody. ${andList(otherOwners.map(first))} ${otherOwners.length === 1 ? "stays" : "stay"}.`] : [];
    rows.push({ key: "owner", label: "Owner", verb: "Passed to", options: otherOwners.length > 1 ? [...nobody, ...to] : [...to, ...nobody] });
  }
  const d = DRAFTS[p.name];
  if (d) rows.push({ key: "drafts", label: `${d} draft${d === 1 ? "" : "s"}`, verb: "Kept for", options: [...team.filter((x) => x.name !== p.name).map((x) => x.name), "Nobody. Delete them."] });
  return rows;
}
export function ownerLine(choice: string | undefined, team: Member[], leaving: string) {
  if (!choice) return "";
  const rest = owners(team).filter((x) => x !== leaving);
  const tail = " Roda always keeps at least one, so the last Owner can only leave by passing it on.";
  return choice.startsWith("Nobody") ? `${rest.length === 1 ? `${rest[0]} stays as the only Owner.` : `${andList(rest)} stay as Owners.`}${tail}` : `${choice} becomes an Owner.${tail}`;
}

export function applyRole(t: TeamState, p: Member, to: Role, why: string, time = "10:00"): TeamState {
  const back = (to === "Reader" || to === "Contributor") && p.looks;
  return { ...t, roles: { ...t.roles, [p.name]: to }, looks: back ? { ...t.looks, [p.name]: "" } : t.looks,
    record: [...t.record, { id: `role-${p.name}-${t.record.length}`, time, by: "Leandro", line: `Changed ${p.name} to ${to}`, reason: why, changed: `${p.name} was ${p.role}, and is now ${to}.${back ? ` ${p.looks} went back to the Owners.` : ""}` }] };
}
export function applyLeave(t: TeamState, p: Member, l: Leave, why: string, team: Member[], time = "10:00"): TeamState {
  const looks = { ...t.looks };
  const roles = { ...t.roles };
  if (p.looks && l.looks && l.looks !== OWNERS_FOR_NOW) {
    const cur = team.find((x) => x.name === l.looks)?.looks ?? "";
    looks[l.looks] = cur ? `${cur}, ${p.looks}` : p.looks;
  }
  if (l.owner && !l.owner.startsWith("Nobody")) roles[l.owner] = "Owner";
  const passed = [p.looks && l.looks ? `${p.looks} to ${l.looks === OWNERS_FOR_NOW ? "the Owners" : l.looks}` : "", l.owner && !l.owner.startsWith("Nobody") ? `the Owner role to ${l.owner}` : "", l.drafts ? (l.drafts.startsWith("Nobody") ? "drafts deleted" : `drafts to ${l.drafts}`) : ""].filter(Boolean);
  return { ...t, looks, roles, removed: [...t.removed, p.name],
    record: [...t.record, { id: `leave-${p.name}`, time, by: "Leandro", line: `Removed ${p.name} from Roda, and passed on what ${first(p.name)} held`, reason: why, changed: passed.length ? `Passed on: ${andList(passed)}.` : "Nothing to pass on." }] };
}

/** Gloo suggests a name from the sentence: the area it names, then "team agent". */
export function suggestName(sentence: string) {
  const m = sentence.match(/\b(?:the\s+)?([A-Z][a-z]+)\s+(?:area|team|screens?)/) ?? sentence.match(/\bof the ([A-Z][a-z]+)/);
  return m ? (/^Reviews?\b/i.test(sentence.trim()) ? `${m[1]} reviewer` : `${m[1]} team agent`) : "New agent";
}
export const teamFor = (name: string) => name.replace(/ team agent$| agent$| reviewer$/i, "").trim() ? `The ${name.replace(/ team agent$| agent$| reviewer$/i, "").trim()} team` : "DesignOps";

/** How to connect an agent from each tool. A best guess, marked so to Leandro: kept here to be easy to correct. */
export const CONNECT: Record<"claude" | "cursor" | "other", [string, string[]]> = {
  claude: ["Claude", ["Open Settings, then Connectors", "Add a custom connector and paste the address", "Paste the key when Claude asks for it"]],
  cursor: ["Cursor", ["Open Settings, then MCP", "Add a new server and paste the address", "Put the key in the header \"Authorization\""]],
  other: ["Another tool", ["Find where the tool adds an MCP server", "Paste the address", "Send the key as a bearer token"]],
};
export const MCP_ADDRESS = "https://mcp.gloo.example/ginga/roda";

/** The invited person joins: their row in Team becomes a person. */
export const applyJoin = (t: TeamState, email: string, name: string): TeamState => {
  const inv = t.invites.find((i) => i.email === email);
  if (!inv) return t;
  return { ...t, invites: t.invites.filter((i) => i.email !== email), joined: [...(t.joined ?? []), { name: name.trim(), email, role: inv.role }] };
};
/** Team shows the invites to Roda. */
export const rodaInvites = (t: TeamState) => t.invites.filter((i) => (i.di ?? "Roda") === "Roda");
