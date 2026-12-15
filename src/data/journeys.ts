// Journeys (one level above patterns) and the business context they are measured by. Handoff 5.
import type { Rel, RelNode } from "./decisions.ts";
import { rodaPatterns, rodaRoute } from "./roda.ts";
import { hay, norm } from "../i18n/t.ts";

export type Shape = "t" | "tt" | "s" | "r" | "f" | "f2" | "o" | "b" | "b2" | "c";
export type Step = { name: string; for: string; must: [string, string][]; patterns: string[]; states: [string, string][]; shape: Shape[] };

export type Journey = {
  id: string; title: string; inProduction: boolean; purpose: string; meta: string; steps: Step[];
  always: [string, string, string?, string?][]; goal: string; watched: string; metric?: string;
  agent: string; history: [string, string][]; paths?: boolean; start: number;
};

export const checkout: Journey = {
  id: "checkout",
  title: "Checkout",
  /** In production stays silent. Only "Not in production yet" shows. */
  inProduction: true,
  purpose: "From the bag to a paid order.",
  meta: "5 steps. Looked after by Product design and the Checkout team.",
  steps: [
    { name: "Bag", for: "Confirm what is being bought, before anything is asked.", shape: ["t", "r", "r", "r", "s", "b"],
      must: [["Items, price, quantity", "Nothing should surprise at payment"], ["Total with shipping", "It is the number people came to check"], ["“Go to checkout”", "The one primary action, and the only way forward"]],
      patterns: ["Bag"],
      states: [["Empty", "Says the bag is empty, with a way back to the shop"], ["Out of stock", "The item says so and leaves the total"]] },
    { name: "Address", for: "Know where the order goes.", shape: ["t", "f", "f", "f2", "s", "b"],
      must: [["Saved addresses first", "Most people have bought before"], ["CEP fills the rest", "Street, city and state come from it, so there is less to type"], ["Total stays in view", "It can change with the address"]],
      patterns: ["Address form"],
      states: [["Not served", "Says so here, before the person goes on"], ["Signed in, one saved address", "The step is skipped"]] },
    { name: "Delivery", for: "Choose how and when it arrives.", shape: ["t", "o", "o", "o", "s", "b"],
      must: [["Price and date per option", "People choose by both"], ["Cheapest already chosen", "Going on takes one click"]],
      patterns: ["Delivery options"],
      states: [["Only one option", "The step is skipped and the option shows in the summary"], ["Slow", "The options show as placeholders, the rest of the page works"]] },
    { name: "Payment", for: "Pay, knowing the final amount.", shape: ["t", "f", "f2", "s", "tt", "b"],
      must: [["Total above the button", "No one pays a number they did not see"], ["Saved methods first", "Most people have bought before"], ["Button says the amount", "“Pay R$ 1.198” is the last check before money leaves"]],
      patterns: ["Payment"],
      states: [["Refused", "Stays here, says why, and keeps what was typed"], ["Slow", "The button shows a Spinner and cannot be pressed twice"]] },
    { name: "Confirmation", for: "Say that it worked, and what happens next.", shape: ["c", "t", "s", "r", "s", "b2"],
      must: [["Order number and date", "They are what people look for later"], ["“Follow the order”", "The one next action, so the journey ends somewhere"]],
      patterns: ["Order confirmation"],
      states: [["Email not sent", "Offers to send it again"]] },
  ],
  /** [rule, why, link label, route] */
  always: [
    ["Never ask twice", "What was typed in one step is known in the next"],
    ["Total always in view", "It is the number people are deciding on"],
    ["One primary action per step", "It is how people find the way forward", "Principle", "/principles/one-primary"],
    ["Going back keeps input", "People go back to check, not to start again", "Decision"],
  ],
  goal: "A paid order, with no surprise at the end",
  watched: "Checkout completion, 68 percent in November", metric: "checkout_completion",
  agent: "", history: [["9 Dec", "Steps use the Bag and Payment patterns"], ["12 Nov", "Delivery step added by Product design"], ["22 Sep", "Created by Leandro"]],
  paths: true, start: 3,
};

export const journeyAgent = `id: journey.checkout
type: journey
owners: [team.product-design, team.checkout]
goal: A paid order, with no surprise at the end.
metric: business.checkout_completion
always:
  - id: no-repeat
    rule: Never ask for the same thing twice.
    why: What was typed in one step is known in the next.
  - id: total-visible
    rule: The total is in view in every step.
    why: It is the number people are deciding on.
  - id: one-primary
    rule: One primary action per step.
    from: principle.one-primary
steps:
  - id: bag
    for: Confirm what is being bought.
    patterns: [bag]
    must: [items with size, price and quantity, total with delivery]
    states: {empty: says so with a way back, out_of_stock: item leaves the total}
  - id: address
    skip_when: signed in with one saved address
    patterns: [address-form]
  - id: delivery
    skip_when: only one option
    patterns: [delivery-options]
  - id: payment
    patterns: [payment]
    must: [final total above the button, label with the amount]
    states: {refused: stay, say why, keep input, slow: spinner, no double press}
  - id: confirmation
    patterns: [order-confirmation]
other_paths:
  - when: signed in with one saved address
    goes: bag to delivery
  - when: only one delivery option
    goes: address to payment
  - when: payment refused
    goes: stays on payment`;

checkout.agent = journeyAgent;

export const searchToBag: Journey = {
  id: "search-to-bag",
  title: "From search to bag",
  inProduction: true,
  purpose: "From a search to the right size in the bag.",
  meta: "3 steps. Looked after by Product design and the Shop team.",
  steps: [
    { name: "Search", for: "Find the right product fast, by what matters to the buyer.", shape: ["f", "o", "r", "r", "r"],
      must: [["Size is a filter", "Most buyers know their size before anything else"], ["Price with instalments on every card", "It is how people compare"]],
      patterns: ["Product list with filters"],
      states: [["No results", "Says which filter to drop, never an empty page"], ["Slow", "Cards show as placeholders, the filters still work"]] },
    { name: "Product", for: "Choose a size and a color, knowing the price.", shape: ["r", "t", "o", "o", "b"],
      must: [["Size before Add to bag, asked in place", "A dialog after the tap makes people start again"], ["Sold out sizes visible", "Hidden sizes look like sizes that don't exist"], ["“Add to bag”", "The one primary action"]],
      patterns: ["Buy box"],
      states: [["Last one", "Says “Only 1 left” in words"], ["All sold out", "Offers to tell the person when it is back"]] },
    { name: "Bag", for: "Check the bag, then go on to pay.", shape: ["t", "r", "r", "s", "b"],
      must: [["Size and color on every item", "Most returns at Ginga are the wrong size"], ["Total with delivery", "No surprise at checkout"]],
      patterns: ["Bag"],
      states: [["Empty", "Says so, with the last search one tap away"], ["Last one", "A warning that it is not held until paid"]] },
  ],
  always: [
    ["Size always in view once chosen", "It is the thing people check most"],
    ["Prices in reais, with instalments", "It is how Brazilians compare prices", "Component", "/components/price"],
    ["One primary action per step", "It is how people find the way forward", "Principle", "/principles/one-primary"],
  ],
  goal: "The right size in the bag, with no doubt about the price",
  watched: "Add to bag, 9 percent of product views in November",
  agent: `id: journey.search-to-bag
type: journey
owners: [team.product-design, team.shop]
goal: The right size in the bag, with no doubt about the price.
always:
  - id: size-visible
    rule: Once chosen, the size is always in view.
    why: It is the thing people check most.
  - id: reais
    rule: Prices in reais, with instalments.
    from: component.price
  - id: one-primary
    rule: One primary action per step.
    from: principle.one-primary
steps:
  - id: search
    patterns: [product-list]
    must: [size is a filter, price with instalments on every card]
    states: {no_results: say which filter to drop, slow: placeholders}
  - id: product
    patterns: [buy-box]
    must: [size before add to bag, asked in place, sold out sizes visible]
  - id: bag
    patterns: [bag]
    must: [size and color on every item, total with delivery]
next: journey.checkout`,
  history: [["9 Dec", "Replaces Add to cart, built from the Shop patterns"]],
  start: 1,
};
export const allJourneys = [searchToBag, checkout];
export const findJourney = (id: string) => allJourneys.find((j) => j.id === id);

/** The journeys list. The team sets the order. Shapes are the step wireframes made small. A note replaces "N steps". */
export type ListJourney = { id: string; name: string; line: string; steps: [string, Shape[]][]; route?: string; note?: [string, "warn" | "note"] };
export const journeys: ListJourney[] = [
  { id: "sign-up", name: "Sign up", line: "From a first visit to an account", steps: [["Email", ["t", "f", "b"]], ["Code", ["t", "f2", "b"]], ["Profile", ["t", "f", "f", "b"]], ["Welcome", ["c", "t", "b2"]]] },
  { id: "sign-in", name: "Sign in", line: "Back into an account", steps: [["Sign in", ["t", "f", "f", "b"]], ["Code", ["t", "f2", "b"]]] },
  { id: "search-to-bag", name: "From search to bag", line: "From a search to the right size in the bag", route: "/journeys/search-to-bag",
    steps: [["Search", ["f", "o", "r", "r"]], ["Product", ["r", "t", "o", "b"]], ["Bag", ["t", "r", "r", "b"]]] },
  { id: "checkout", name: "Checkout", line: "From the bag to a paid order", route: "/journeys/checkout",
    steps: [["Bag", ["t", "r", "r", "b"]], ["Address", ["t", "f", "f", "b"]], ["Delivery", ["t", "o", "o", "b"]], ["Payment", ["t", "f", "f2", "b"]], ["Confirmation", ["c", "t", "b2"]]] },
  { id: "track", name: "Track an order", line: "From \u201cwhere is it\u201d to an answer", note: ["Not in production yet", "note"],
    steps: [["Orders", ["t", "r", "r"]], ["Order", ["t", "r", "b2"]], ["Tracking", ["t", "o", "o", "o"]]] },
  { id: "return", name: "Return an item", line: "From a problem to a refund", note: ["1 step uses a deprecated pattern", "warn"],
    steps: [["Order", ["t", "r", "b2"]], ["Reason", ["t", "o", "o", "b"]], ["Method", ["t", "o", "o", "b"]], ["Confirmation", ["c", "t", "b2"]]] },
];
/** Search matches the name, the line and the names of the steps. */
export const findJourneys = (q: string, xs = journeys) => {
  const t = norm(q.trim());
  return t ? xs.filter((j) => hay(j.name, j.line, ...j.steps.map(([n]) => n)).includes(t)) : xs;
};

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);
const PRODUCTS: [string, string][] = [["Web store", "Web"], ["iPhone app", "iOS"], ["Android app", "Android"]];

/** The same graph as on a component: patterns and components on the left, the products that use it on the right.
 *  Components come from the patterns that have a page, so the graph can't drift from them. */
export function journeyRel(j: Journey = checkout): Rel {
  const stepsWith = (p: string) => j.steps.filter((s) => s.patterns.includes(p)).map((s) => s.name);
  const pats = [...new Set(j.steps.flatMap((s) => s.patterns))];
  const pat = (p: string): RelNode => ({ name: p, kind: "pat", line: `In ${list(stepsWith(p))}`, variants: "", more: "", route: rodaPatterns.find((x) => x.name === p)?.route,
    says: `${j.title} uses ${p} in ${list(stepsWith(p))}.`, rows: [["Steps", list(stepsWith(p))], ["Channels", "Web, iOS, Android"]] });
  const through = new Map<string, string[]>();
  for (const p of pats) for (const c of rodaPatterns.find((x) => x.name === p)?.comps ?? []) through.set(c, [...(through.get(c) ?? []), p]);
  const comp = ([c, ps]: [string, string[]]): RelNode => ({ name: c, kind: "comp", line: `In ${list(ps)}`, route: rodaRoute(c), variants: "", more: "",
    says: `${j.title} uses ${c} through ${list(ps)}.`, rows: [["Through", list(ps)], ["Channels", "Web, iOS, Android"]] });
  const n = j.steps.length;
  const prod = ([p, ch]: [string, string]): RelNode => ({ name: p, kind: "prod", line: `All ${n} steps, on ${ch}`, times: 1, variants: "", more: "",
    says: `${p} follows ${j.title} in all ${n} steps.`, rows: [["Channel", ch], ["Steps", `All ${n}`]] });
  return {
    uses: [{ title: "Patterns", kind: "pat", nodes: pats.map(pat) }, { title: "Components", kind: "comp", nodes: [...through].map(comp) }],
    usedBy: [{ title: "Products", kind: "prod", nodes: PRODUCTS.map(prod) }],
    principles: [["One primary action per view", "Why each step has one way forward", "/principles/one-primary"], ["Everyone can use it", "Why every step is checked for contrast and focus", "/principles"]],
    decisions: ["one-primary"],
    titles: [`${j.title} uses`, `Uses ${j.title}`],
  };
}

// ---------- Business context ----------

export type Entry = { name: string; line: string; src: string; long: string; source: string; own: string; rev: string; who: string; used: string[] };
export const entries: Record<string, Entry> = {
  about: { name: "Who we are", line: "Ginga sells sneakers, shoes and clothes online in Brazil", src: "Written here", long: "Ginga sells sneakers, shoes and clothes online, only in Brazil. Ginga is the general store, Ginga Joga is sport, and Ginga Rua is street and casual wear.",
    source: "Written in Gloo by Marina Costa", own: "Marina Costa", rev: "June 2027", who: "People and all agents", used: [] },
  goal: { name: "Goal for this year", line: "Grow repeat purchase from 31 to 38 percent by June 2027", src: "Written here", long: "The company goal for the year. When two options are equal, choose the one that helps a second purchase.",
    source: "Written in Gloo by Marina Costa", own: "Marina Costa", rev: "June 2027", who: "People and all agents", used: ["Checkout journey", "Overview"] },
  never: { name: "Never", line: "Never show a price without shipping", src: "Written here", long: "A price without shipping was the first reason for abandoned carts in the 2025 research. It applies to every screen and channel.",
    source: "Written in Gloo by Marina Costa", own: "Marina Costa", rev: "June 2027", who: "People and all agents", used: ["Checkout journey", "Bag pattern"] },
  checkout_completion: { name: "Checkout completion", line: "68 percent in November, goal 72", src: "QuickSight", long: "Paid orders divided by carts that reached checkout. Gloo reads the number, the month and the goal. It does not keep the history.",
    source: "Amazon QuickSight, the \"Funnel\" dashboard. Read every night.", own: "Marina Costa", rev: "March 2027", who: "People and all agents", used: ["Checkout journey"] },
  repeat_purchase: { name: "Repeat purchase", line: "31 percent, goal 38 by June", src: "QuickSight", long: "Customers who buy again within 12 months.",
    source: "Amazon QuickSight, the \"Funnel\" dashboard. Read every night.", own: "Marina Costa", rev: "March 2027", who: "People and all agents", used: ["Goal for this year"] },
  mobile_share: { name: "Orders on a phone", line: "74 percent in November", src: "QuickSight", long: "Share of paid orders made on a phone, app and mobile web together.",
    source: "Amazon QuickSight, the \"Funnel\" dashboard. Read every night.", own: "Marina Costa", rev: "March 2027", who: "People and all agents", used: [] },
  free_shipping: { name: "Free shipping", line: "On orders above R$ 199", src: "Sheet", long: "Applies to the whole country. Show how much is missing to reach it.",
    source: "Google Sheets, \"Commercial rules 2026\". A change arrives as a proposal.", own: "Marina Costa", rev: "January 2027", who: "People and all agents", used: ["Bag pattern", "Buy box pattern"] },
  installments: { name: "Installments", line: "Up to 10, with no interest above R$ 300", src: "Sheet", long: "Show the installment price next to the full price, never alone.",
    source: "Google Sheets, \"Commercial rules 2026\". A change arrives as a proposal.", own: "Marina Costa", rev: "January 2027", who: "People and all agents", used: ["Payment pattern", "Buy box pattern"] },
  returns: { name: "Returns", line: "30 days, and the first return is free", src: "Written here", long: "Say it before payment, not only after.",
    source: "Written in Gloo by Marina Costa", own: "Marina Costa", rev: "June 2027", who: "People and all agents", used: [] },
  everyday: { name: "Everyday buyer", line: "18 to 34, buys on the phone, afraid of the wrong size", src: "Written here", long: "The main customer. Short on time and money, buys without trying on. Reads reviews and checks the size chart twice.",
    source: "Written in Gloo by Davi Rocha, from the 2026 research", own: "Davi Rocha", rev: "September 2027", who: "People and all agents", used: [] },
  gift: { name: "Gift buyers", line: "Buys for someone else, mostly in November and May", src: "Written here", long: "Needs a delivery date they can trust more than a low price.",
    source: "Written in Gloo by Davi Rocha, from the 2026 research", own: "Davi Rocha", rev: "September 2027", who: "People and all agents", used: [] },
  competitors: { name: "Competitors", line: "Three marketplaces compete on price. Ginga competes on curation.", src: "Written here", long: "Do not design price comparisons or \"lowest price\" claims. The advantage is fewer, better choices.",
    source: "Written in Gloo by Marina Costa", own: "Marina Costa", rev: "Was due in October 2026", who: "People and agents inside Gloo. Not sent to outside agents.", used: [] },};
export const alwaysSent = ["about", "goal", "never"];
export const categories: [string, string[]][] = [["Numbers", ["checkout_completion", "repeat_purchase", "mobile_share"]], ["Rules", ["free_shipping", "installments", "returns"]],
  ["Customers", ["everyday", "gift"]], ["Market", ["competitors"]]];
/** Words sent with every request, against the cap of 120. */
export const alwaysWords = () => alwaysSent.reduce((n, k) => n + entries[k].line.split(/\s+/).length, 0);
export const usedRoute: Record<string, string> = { "Checkout journey": "/journeys/checkout", ...Object.fromEntries(rodaPatterns.map((p) => [`${p.name} pattern`, p.route])) };

export const businessAgent = `id: business.ginga
type: business-context
scope: organization
always:            # sent with every request, 26 of 120 words
  - id: business.about
    text: Ginga sells sneakers, shoes and clothes online in Brazil.
  - id: business.goal
    text: Grow repeat purchase from 31 to 38 percent by June 2027.
  - id: business.never
    text: Never show a price without shipping.
index:             # one line each, the full entry is fetched by id
  numbers:
    - business.checkout_completion: 68 percent in November, goal 72
    - business.repeat_purchase: 31 percent, goal 38 by June
    - business.mobile_share: 74 percent in November
  rules:
    - business.free_shipping: On orders above R$ 199
    - business.installments: Up to 10, with no interest above R$ 300
    - business.returns: 30 days, and the first return is free
  customers:
    - business.everyday: 18 to 34, buys on the phone, afraid of the wrong size
    - business.gift: Buys for someone else, mostly in November and May
  market: []       # one entry is not sent to outside agents

# get business.checkout_completion
id: business.checkout_completion
value: 68 percent
as_of: 2026-11
goal: 72 percent
source: quicksight, read 2026-12-05
owner: marina.costa
review_by: 2027-03
used_by: [journey.checkout]`;
