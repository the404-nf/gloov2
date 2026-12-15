// One person in Team: what they look after and what they may do. Handoff 8. Demo content.
// A person's page is about responsibility: no status, no last seen, no counts, and never what waits on them.
import { people, type Member, type Role } from "./system.ts";

export const personSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const personRoute = (name: string) => `/team/people/${personSlug(name)}`;
export const findPerson = (slug: string, list: Member[] = people) => list.find((p) => personSlug(p.name) === slug);
export const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
export const first = (name: string) => name.split(" ")[0];

/** "a, b and c" */
export const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

type Extra = { job?: string; area: string; /** Ids an agent reads. */ slugs: string[]; activity: [string, string, string][] };
/** What the Team row does not say. Ana's comes from the approved preview; the others are filled in for the prototype. */
const extra: Record<string, Extra> = {
  "Leandro Gravallos": { job: "Leads DesignOps at Ginga.", area: "Pages", slugs: ["principles", "foundation.color"], activity: [
    ["Approved", "Stronger hover on the ghost Button", "4 Dec"], ["Recorded a decision", "The focus ring is Info blue in every theme", "18 Nov"], ["Became Owner", "Of Roda, when it was set up", "1 Sep"]] },
  "Marta Reis": { job: "Looks after the Figma library at Ginga.", area: "Library", slugs: ["integration.figma-library"], activity: [
    ["Synced", "Customer research 2026", "12 May"], ["Became Owner", "Of Roda, by Leandro Gravallos", "1 Sep"]] },
  "Ana Lima": { job: "Product designer on the Checkout team.", area: "Components", slugs: ["component.button", "component.menu", "component.dialog"], activity: [
    ["Asked for a change", "Add a Destructive Button", "3 Dec"], ["Approved", "Menu, keyboard order of items", "28 Nov"], ["Proposed", "Dialog, a wider size for forms", "21 Nov"],
    ["Recorded a decision", "One primary button per screen", "14 Nov"], ["Became Maintainer", "Of Button, Menu and Dialog, by Leandro Gravallos", "2 Sep"]] },
  "Rafa Lima": { job: "Developer on the Checkout team.", area: "Patterns", slugs: ["pattern.checkout"], activity: [
    ["Proposed", "Add a Destructive Button, with the Checkout team agent", "3 Dec"], ["Became Contributor", "By Leandro Gravallos", "8 Sep"]] },
  "Marco Dias": { job: "Product designer on Ginga Joga.", area: "Themes", slugs: ["theme.ginga-joga"], activity: [
    ["Proposed", "Rename ghost to subtle", "5 Dec"], ["Became Contributor", "By Marta Reis", "15 Sep"]] },
  "Dani Alves": { area: "", slugs: [], activity: [["Became Reader", "By Marta Reis", "6 Oct"]] },
  "Edu Pires": { area: "", slugs: [], activity: [["Became Reader", "By Leandro Gravallos", "20 Oct"]] },
};

export type Person = Member & { role: Role; initials: string; looksAfter: string[]; head: string; job?: string; area: string; activity: [string, string, string][]; yaml: string };

export function person(m: Member): Person {
  const x = extra[m.name] ?? { area: "", slugs: [], activity: [] };
  const role = m.role ?? "Reader";
  const looksAfter = m.looks ? m.looks.split(", ") : [];
  const head = looksAfter.length ? `${role}. Looks after ${andList(looksAfter)}.` : `${role}.`;
  const may = role === "Owner" ? ["approve anything in Roda", "propose a change to anything in Roda", "release", "change roles"]
    : role === "Maintainer" ? ["approve proposals on what this person looks after", "propose a change to anything in Roda"]
    : role === "Contributor" ? ["propose a change to anything in Roda"] : ["read Roda and ask questions"];
  const mayNot = role === "Owner" ? [] : role === "Maintainer" ? ["release", "change roles"] : role === "Contributor" ? ["approve", "release", "change roles"] : ["propose", "approve", "release"];
  const approves = role === "Owner" || role === "Maintainer";
  const yaml = [
    `id: person.${personSlug(m.name)}`, "type: person", `role: ${role.toLowerCase()}`,
    ...(m.name === "Ana Lima" ? ["team: checkout"] : []),
    `looks_after: [${x.slugs.join(", ")}]`,
    "may:", ...may.map((s) => `  - ${s}`),
    ...(mayNot.length ? ["may_not:", ...mayNot.map((s) => `  - ${s}`)] : []),
    "for_agents:",
    ...(approves && looksAfter.length ? [`  - a proposal that touches ${andList(looksAfter).replace(" and ", " or ")} goes to this person`] : []),
    "  - never write to a person directly. A proposal is how you reach them.",
    "  - do not say when they will answer",
  ].join("\n");
  return { ...m, role, initials: initials(m.name), looksAfter, head, job: x.job, area: x.area, activity: x.activity, yaml };
}
