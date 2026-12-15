// The organization pages and the account (handoff 13). Demo content: Ginga, with Roda and Backstage.
import type { Member, Role } from "./system.ts";
import type { Invite } from "./team.ts";

/** What every design infrastructure at Ginga starts from. Rows link to Roda's own page where there is one. */
export const SHARED: { title: string; rows: [string, string, string][] }[] = [
  { title: "Principles", rows: [
    ["Always accessible", "Everything meets WCAG AA, in every theme.", "/principles"],
    ["One primary action", "A screen has one thing it asks for.", "/principles/one-primary"],
    ["Say it plainly", "Short words, no jargon.", "/principles"],
    ["Respect the person's time", "Ask only for what is needed now.", "/principles"]] },
  { title: "Brand", rows: [["Logo", "The Ginga logo and how to place it", "/brand/logo"], ["Tone of voice", "How Ginga sounds", "/brand/voice"]] },
  { title: "Knowledge", rows: [["Customer research 2026", "Interviews and surveys, synced from Drive", "/ai-assets/knowledge/customer-research-2026"]] },
];

/** Admins of Ginga, and each person's role in Backstage. Their role in Roda comes from Team. */
export const ADMINS = ["Leandro Gravallos", "Marta Reis"];
export const BACKSTAGE: Record<string, Role> = { "Leandro Gravallos": "Reader", "Caio Prado": "Owner", "Rafa Lima": "Contributor", "Lia Santos": "Maintainer", "Bruno Melo": "Contributor", "Iris Duarte": "Contributor", "Theo Ramos": "Reader", "Nina Couto": "Reader" };

const prep = (r: Role) => (r === "Owner" || r === "Reader" ? "of" : "in");
/** "Owner of Roda. Reader of Backstage." or "Contributor in Roda and Backstage." */
export function whereLine(roda?: Role, back?: Role): string {
  if (roda && back && roda === back) return `${roda} ${prep(roda)} Roda and Backstage.`;
  return [roda && `${roda} ${prep(roda)} Roda.`, back && `${back} ${prep(back)} Backstage.`].filter(Boolean).join(" ");
}

export type OrgRow = { name: string; line: string; mark?: "Admin" | "Invite sent"; roda: boolean; invite?: string };
/** Everyone at Ginga: Roda's team as it stands, people only in Backstage, and invites. Admins first, invites after the people of Roda. */
export function orgPeople(team: Member[], invites: Invite[]): OrgRow[] {
  const roda = team.map((m): OrgRow => ({ name: m.name, line: whereLine(m.role, BACKSTAGE[m.name]), mark: ADMINS.includes(m.name) ? "Admin" : undefined, roda: true }));
  const onlyBack = Object.keys(BACKSTAGE).filter((n) => !team.some((m) => m.name === n)).map((n): OrgRow => ({ name: n, line: whereLine(undefined, BACKSTAGE[n]), roda: false }));
  const inv = invites.map((i): OrgRow => ({ name: i.email, line: `${i.role} ${prep(i.role)} ${i.di ?? "Roda"}.`, mark: "Invite sent", roda: false, invite: i.email }));
  const first = ["Leandro Gravallos", "Marta Reis", "Ana Lima", "Caio Prado", "Rafa Lima"];
  const rank = (r: OrgRow) => { const i = first.indexOf(r.name); return i < 0 ? first.length : i; };
  const people = [...roda, ...onlyBack].sort((a, b) => rank(a) - rank(b));
  // The demo order of the preview: Admins, then people, with invites shown in the first page.
  return [...people.slice(0, 5), ...inv, ...people.slice(5)];
}
export const findOrgPeople = (rows: OrgRow[], q: string) => { const s = q.trim().toLowerCase(); return s ? rows.filter((r) => r.name.toLowerCase().includes(s)) : rows; };
export const PEOPLE_SHOWN = 7;

export const WHO_JOINS = { invited: "A person gets in only with an invite.", domain: "Anyone with an ginga.example email gets in without an invite, as a Reader of every design infrastructure." };

/** What the invited person reads: "You come in as a Contributor: you read everything, and propose changes." */
export const JOIN_LINE: Record<Role, string> = {
  Reader: "you read everything, and can ask Gloo.",
  Contributor: "you read everything, and propose changes.",
  Maintainer: "you propose changes, and approve proposals.",
  Owner: "you approve anything, release Roda, and change roles.",
};
export const joinSentence = (by: string, role: Role) => `${by} invited you to Roda, the design infrastructure of Ginga's stores. You come in as ${role === "Owner" ? "an" : "a"} ${role}: ${JOIN_LINE[role]}`;
/** A name from an invited email, as a first guess: "bia.costa@ginga.example" is "Bia Costa". */
export const nameFromEmail = (email: string) => email.split("@")[0].split(/[._-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

// ---------- Your account ----------
export const REACH = {
  waits: ["In Gloo and Slack", "In Gloo and email", "In Gloo only"],
  changed: ["One summary a day", "One summary a week", "Never"],
  urgent: ["At once, in Slack", "At once, by email", "With the rest"],
} as const;
export type Reach = { waits: string; changed: string; urgent: string };
export const REACH_START: Reach = { waits: REACH.waits[0], changed: REACH.changed[0], urgent: REACH.urgent[0] };
export const CHANGED_LINE: Record<string, string> = {
  "One summary a day": "Everything is always in Gloo. The summary comes at 09:00, in Slack.",
  "One summary a week": "Everything is always in Gloo. The summary comes on Monday at 09:00, in Slack.",
  Never: "Everything is always in Gloo. You get no summary, so you see changes when you open a page.",
};
export const FOLLOWS: [string, string, boolean][] = [["Button", "/components/button", true], ["Menu", "/components/menu", true], ["Dialog", "/components/dialog", true], ["Checkout", "/journeys/checkout", false]];
