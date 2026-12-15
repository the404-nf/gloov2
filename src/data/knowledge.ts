import type { Rel, RelNode } from "./decisions.ts";
// One knowledge source, "Customer research 2026". Handoff 8. Demo content.
// A knowledge page is a summary: the documents stay where they live, in Notion.

export type KSection = { key: string; name: string; line: string };

export const research = {
  name: "Customer research 2026",
  route: "/ai-assets/knowledge/customer-research-2026",
  purpose: "What 42 customers told us about buying on Ginga.",
  owner: "Research",
  says: [
    ["Leaving checkout", "Delivery cost shown late is the main reason people leave"],
    ["Accounts", "On a phone, people do not create an account before the first order"],
    ["Returns", "People look for the return rule before they pay"],
    ["Ginga Joga", "Runners compare grip and cushioning before the price"],
    ["Ginga Rua", "People look at a whole outfit, not one piece"],
  ] as [string, string][],
  when: [
    ["Use it for", "A choice that depends on what customers do, want or struggle with"],
    ["Not for", "Numbers from the business. Those are in Business context."],
    ["Always", "Link the section, and write “customers told us”, not “customers want”"],
    ["Warns", "An agent tells you when this has not been synced for 30 days"],
  ] as [string, string][],
  /** Six shown, the rest behind "8 more". The last eight are filled in for the prototype. */
  sections: [
    { key: "leaving-checkout", name: "Leaving checkout", line: "Why people stop between cart and payment" },
    { key: "accounts", name: "Accounts", line: "When people agree to sign up, and when they refuse" },
    { key: "returns", name: "Returns", line: "What makes a return feel safe" },
    { key: "ginga-joga", name: "Ginga Joga", line: "People buying for sport" },
    { key: "ginga-rua", name: "Ginga Rua", line: "People buying street and casual wear" },
    { key: "search", name: "Search", line: "The words people type, and what they expect back" },
    { key: "payment", name: "Payment", line: "Which ways to pay people trust, and which they avoid" },
    { key: "delivery", name: "Delivery", line: "What people expect to know about when it arrives" },
    { key: "sizes", name: "Sizes", line: "How people choose a size without trying it on" },
    { key: "care", name: "Care", line: "What people want to know about washing and wear" },
    { key: "reviews", name: "Reviews", line: "Which reviews people read, and which they skip" },
    { key: "saving", name: "Saving for later", line: "Lists, and why people come back to them" },
    { key: "stores", name: "Stores", line: "When people go to a store after looking online" },
    { key: "help", name: "Help", line: "Where people look for help, and what they ask" },
  ] as KSection[],
  shown: 6,
  versions: [
    { key: "may", label: "Synced on 12 May", by: "By Marta Reis. Added the Ginga Rua interviews." },
    { key: "april", label: "Added on 3 April", by: "By Marta Reis. First version, 28 interviews." },
  ],
  benches: {
    knows: { input: "Why do people leave at checkout?", answer: "Customers told us that the delivery cost appears too late. Six of nine saw it only on the payment step, and four of them left.", from: "Leaving checkout", read: "Read 1 of 14 sections." },
    unknown: { input: "How many orders did we have in May?", answer: "This source does not say. It is interviews, not numbers. Order numbers are in Business context.", from: "Business context", read: "Read the summary only." },
  },
  yaml: `id: knowledge.customer-research-2026
type: knowledge
owner: team.research
use_when: a choice depends on what customers do, want or struggle with
do_not_use_when: you need a number from the business (use business context)
source: notion "Research / Customer study 2026", 14 documents
synced: 2026-12-04
warn_if_not_synced_for: 30 days
review_by: 2027-05-31
stale: false
private: names and contact details are removed
must:
  - link the section you used
  - say "customers told us", never "customers want" as a fact about everyone
  - if stale is true, or the last sync is older than 30 days, say so
    before you use it
always_sent: the summary below (96 words)
sections: 14, read one with gloo_get when the task needs it`,
  markdown: `# Customer research 2026
42 customers, interviewed from March to May 2026, about buying on Ginga.
- Delivery cost shown late is the main reason people leave checkout.
  (section: leaving-checkout)
- People on a phone do not create an account before the first order.
  (section: accounts)
- Returns feel risky. People look for the return rule before paying.
  (section: returns)
- Runners compare grip and cushioning before the price.
  (section: ginga-joga)
- Street wear buyers look at a whole outfit, not one piece.
  (section: ginga-rua)
Sections: leaving-checkout, accounts, returns, ginga-joga, ginga-rua,
search, payment, delivery, and 6 more.`,
};

const kn = (name: string, line: string, says: string, route?: string): RelNode =>
  ({ name, kind: "prod", line, says, route, times: 1, variants: "", more: "", rows: [["What", line]] });

/** The same graph as on a component: the documents it summarises on the left, what reads or cites it on the right. */
export function knowledgeRel(): Rel {
  const name = "Customer research 2026";
  return {
    uses: [{ title: "Documents in Notion", kind: "prod", nodes: research.sections.map((s) => kn(s.name, s.line, `${name} summarises ${s.name}.`)) }],
    usedBy: [
      { title: "Agents", kind: "prod", nodes: [kn("Checkout team agent", "Reads it before it proposes a checkout screen", "Checkout team agent reads it before it proposes a checkout screen.", "/team/session"), kn("Health keeper", "Reads it when it judges an exception", "Health keeper reads it when it judges an exception.")] },
      { title: "Skills", kind: "prod", nodes: [kn("Build a screen", "Reads it for who the screen is for", "Build a screen reads it for who the screen is for."), kn("Draft a variant", "Reads it for how people shop", "Draft a variant reads it for how people shop.")] },
      { title: "Journeys", kind: "prod", nodes: [kn("Checkout", "Cites it for the shipping step", "Checkout cites it for the shipping step.", "/journeys/checkout")] },
      { title: "Decisions", kind: "prod", nodes: [kn("Show delivery cost in the cart", "Cites it as the reason", "Show delivery cost in the cart cites it as the reason.")] },
    ],
    principles: [], decisions: [],
    titles: [`${name} summarises`, `Uses ${name}`],
  };
}
