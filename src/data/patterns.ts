import { hay, norm } from "../i18n/t.ts";
import type { Rel, RelGroup, RelNode } from "./decisions.ts";
import { rodaRoute } from "./roda.ts";
// Patterns: components arranged to solve one problem. Handoff 9. Demo content.
// Component, pattern and journey are three levels that link to each other.

/** A small drawing of a pattern: a column of parts. f field, h half field, b button, c checkbox, t text line, r row of two, k card. */
export type Part = "f" | "h" | "b" | "c" | "t" | "r" | "k" | "o";
export type ListPattern = { id: string; name: string; line: string; draw: Part[]; route?: string; note?: [string, "warn"] };

export const patternGroups: { title: string; team: string; items: ListPattern[] }[] = [
  { title: "Shop", team: "The Shop team", items: [
    { id: "product-list", name: "Product list with filters", line: "Products to compare, narrowed by size, sport and price", draw: ["f", "o", "k", "k"], route: "/patterns/product-list" },
    { id: "buy-box", name: "Buy box", line: "Everything needed to choose a size and buy", draw: ["k", "t", "r", "b"], route: "/patterns/buy-box" },
  ] },
  { title: "Checkout", team: "The Checkout team", items: [
    { id: "bag", name: "Bag", line: "What is in the bag, and what it costs", draw: ["r", "r", "t", "b"], route: "/patterns/bag" },
    { id: "address-form", name: "Address form", line: "Asks for an address with little typing", draw: ["f", "f", "h", "f", "b"], route: "/patterns/address-form" },
    { id: "delivery-options", name: "Delivery options", line: "Choosing how and when it arrives", draw: ["o", "o", "o", "b"] },
    { id: "payment", name: "Payment", line: "Pix, card or boleto, and the total before paying", draw: ["o", "o", "f", "b"], route: "/patterns/payment" },
    { id: "promo-code", name: "Promo code", line: "A place to type a code, closed until asked", draw: ["t", "f"], note: ["Uses Tooltip, which is deprecated", "warn"] },
    { id: "order-confirmation", name: "Order confirmation", line: "Says the order went through, and what comes next", draw: ["k", "t", "b"] },
  ] },
  { title: "Account", team: "The Accounts team", items: [
    { id: "sign-in-form", name: "Sign in form", line: "Email first, then the way to prove it", draw: ["f", "b", "t"] },
    { id: "saved-addresses", name: "Saved addresses", line: "Pick, change or add an address", draw: ["o", "o", "b"] },
    { id: "order-history", name: "Order history", line: "Past orders, newest first", draw: ["r", "r", "r"] },
  ] },
  { title: "Everywhere", team: "DesignOps", items: [
    { id: "confirm", name: "Confirm", line: "Asks before something that cannot be undone", draw: ["t", "t", "r"] },
    { id: "empty-state", name: "Empty state", line: "Says nothing is here, and what to do", draw: ["k", "t", "b"] },
    { id: "error-message", name: "Error message", line: "Says what went wrong and how to fix it", draw: ["k", "t"] },
    { id: "search-with-results", name: "Search with results", line: "A field, and what it found", draw: ["f", "r", "r"] },
  ] },
];
export const patternCount = patternGroups.reduce((n, g) => n + g.items.length, 0);

/** Search matches the name and the line. Groups with nothing left are dropped. */
export const findPatterns = (q: string) => {
  const t = norm(q.trim());
  return patternGroups.map((g) => ({ ...g, items: g.items.filter((p) => !t || hay(p.name, p.line).includes(t)) })).filter((g) => g.items.length);
};


// ---------- The five patterns with a page (handoff 15, Part 4) ----------
// Each one is built from Roda components that have a page. The drawing on the page is made of the real components.

export type PatternPart = { n: number; comp: string; for: string };
export type PatternDef = {
  id: string; name: string; group: string; team: string; purpose: string;
  parts: PatternPart[]; states: [string, string][];
  rules: [string, string, "Must" | "Should"][]; use: [string, string][];
  spacing: [string, string, string][]; width: [string, string][];
  journeys: [string, string][]; alsoIn: string[]; history: [string, string][];
};

export const patternDefs: PatternDef[] = [
  { id: "product-list", name: "Product list with filters", group: "Shop", team: "the Shop team", purpose: "Shows products to compare, narrowed by what matters to the buyer.",
    parts: [{ n: 1, comp: "Breadcrumb", for: "Where the list sits" }, { n: 2, comp: "Search field", for: "Find by name" }, { n: 3, comp: "Chip", for: "Filters: sport, size, on sale" },
      { n: 4, comp: "Select", for: "Sort order" }, { n: 5, comp: "Product card", for: "One per product" }],
    states: [["all", "All"], ["filtered", "Filtered"], ["none", "No results"]],
    rules: [["Filters show what is on, as chips", "People forget what they turned on, and think the store is small", "Must"],
      ["No results says which filter to drop", "An empty page makes people leave; one tap brings products back", "Must"],
      ["Size is a filter, never hidden in a menu", "Most buyers know their size before anything else", "Should"]],
    use: [["Use it for", "Search results, a section like Men's sneakers, a sale"], ["Not for", "Three or fewer products. Show them as cards without filters."]],
    spacing: [["Between cards", "16", "space.4"], ["Filters to cards", "24", "space.6"]],
    width: [["Cards", "3 across from 960, 2 from 600, 1 on a phone"], ["Filters", "One row that scrolls sideways on a phone"]],
    journeys: [["From search to bag, step Search", "/journeys/search-to-bag"]], alsoIn: ["Search with results"],
    history: [["2 Dec", "Size became a filter chip"], ["14 Oct", "First version, by the Shop team"]] },
  { id: "buy-box", name: "Buy box", group: "Shop", team: "the Shop team", purpose: "Everything a buyer needs to choose a size and put it in the bag.",
    parts: [{ n: 1, comp: "Image gallery", for: "Photos of the product" }, { n: 2, comp: "Rating", for: "What buyers thought" }, { n: 3, comp: "Price", for: "With instalments" },
      { n: 4, comp: "Color swatches", for: "Color, by name" }, { n: 5, comp: "Size picker", for: "Size, sold out ones visible" }, { n: 6, comp: "Quantity stepper", for: "How many" },
      { n: 7, comp: "Button", for: "Primary, “Add to bag”" }, { n: 8, comp: "Accordion", for: "Materials, care, delivery" }],
    states: [["choose", "No size yet"], ["chosen", "Size chosen"], ["last", "Last one"]],
    rules: [["Size before Add to bag, and asked for in place", "A dialog after the tap makes people start again", "Must"],
      ["Price and instalments above the button", "No one adds something without seeing what it costs", "Must"],
      ["The size guide is one tap from the sizes", "Fit is the first question in our research", "Should"]],
    use: [["Use it for", "The product page, on every channel"], ["Not for", "Quick add from a list. That keeps the card and opens sizes in place."]],
    spacing: [["Between groups", "24", "space.6"], ["Label to its choices", "8", "space.2"]],
    width: [["Gallery and choices", "Side by side from 960, gallery on top below"], ["Add to bag", "Full width of the choices column"]],
    journeys: [["From search to bag, step Product", "/journeys/search-to-bag"]], alsoIn: [],
    history: [["2 Dec", "Last one says so in words"], ["10 Oct", "First version, by the Shop team"]] },
  { id: "bag", name: "Bag", group: "Checkout", team: "the Checkout team", purpose: "Shows what is in the bag and what it costs, with one way forward.",
    parts: [{ n: 1, comp: "Cart item", for: "One per product" }, { n: 2, comp: "Quantity stepper", for: "Inside each Cart item" }, { n: 3, comp: "Notice", for: "Delivery or stock news" },
      { n: 4, comp: "Order summary", for: "Subtotal, delivery, total" }, { n: 5, comp: "Button", for: "Primary, “Go to checkout”" }],
    states: [["filled", "Two items"], ["last", "Last one"], ["empty", "Empty"]],
    rules: [["The total includes delivery before checkout", "A cost that appears at the end is the first reason people leave", "Must"],
      ["Size and color on every item", "Most returns at Ginga are the wrong size", "Must"],
      ["Removing can be undone", "People remove by mistake on a phone", "Should"]],
    use: [["Use it for", "The bag page, and the first step of Checkout"], ["Not for", "A mini bag in the header. That shows a count and a link."]],
    spacing: [["Between items", "16", "space.4"], ["Summary to button", "16", "space.4"]],
    width: [["Items and summary", "Side by side from 960, summary below on a phone"], ["Button", "Full width of the summary"]],
    journeys: [["From search to bag, step Bag", "/journeys/search-to-bag"], ["Checkout, step Bag", "/journeys/checkout"]], alsoIn: [],
    history: [["28 Nov", "Delivery shown before checkout"], ["1 Sep", "Renamed from Cart summary"]] },
  { id: "address-form", name: "Address form", group: "Checkout", team: "the Checkout team", purpose: "Asks for an address with as little typing as possible.",
    parts: [{ n: 1, comp: "Steps", for: "Bag, Address, Payment" }, { n: 2, comp: "Input", for: "Name" }, { n: 3, comp: "Input", for: "CEP" }, { n: 4, comp: "Input", for: "Street and number" },
      { n: 5, comp: "Select", for: "State" }, { n: 6, comp: "Checkbox", for: "Save for next time" }, { n: 7, comp: "Button", for: "Primary, “Continue”" }],
    states: [["empty", "Empty"], ["filled", "Filled"], ["error", "With an error"]],
    rules: [["CEP before street", "It fills the street, the city and the state, and people type less", "Must"],
      ["One column, always", "Two columns make people skip fields", "Must"], ["Keep what was typed", "When something fails, nothing typed is lost", "Should"]],
    use: [["Use it for", "A delivery or a billing address"], ["Not for", "Store pickup. Use “Pick a store”."]],
    spacing: [["Between fields", "16", "space.4"], ["Before the button", "24", "space.6"]],
    width: [["The form", "Fills the space, up to 480"], ["CEP", "Half the form, alone on its line"], ["Button", "Full width on a phone. As wide as its label from 600 up."]],
    journeys: [["Checkout, step Address", "/journeys/checkout"]], alsoIn: ["Saved addresses"],
    history: [["9 Dec", "CEP, for Brazil"], ["20 Sep", "First version, by the Checkout team"]] },
  { id: "payment", name: "Payment", group: "Checkout", team: "the Checkout team", purpose: "Pix, card or boleto, with the total in view before paying.",
    parts: [{ n: 1, comp: "Steps", for: "Bag, Address, Payment" }, { n: 2, comp: "Radio", for: "Pix, card or boleto" }, { n: 3, comp: "Input", for: "Card number, for a card" },
      { n: 4, comp: "Order summary", for: "The total, above the button" }, { n: 5, comp: "Button", for: "Primary, “Pay R$ 1.198”" }, { n: 6, comp: "Dialog", for: "Confirms a card payment" }],
    states: [["pix", "Pix"], ["card", "Card"], ["confirm", "Confirming"], ["refused", "Refused"]],
    rules: [["The button says the amount", "“Pay R$ 1.198” is the last check before money leaves", "Must"],
      ["A refused card keeps the rest of the order", "Typing it all again is the main reason people give up", "Must"],
      ["Pix first", "Most Ginga buyers pay with Pix", "Should"]],
    use: [["Use it for", "The payment step of Checkout"], ["Not for", "Saving a card in the account. Use “Saved cards”."]],
    spacing: [["Between options", "8", "space.2"], ["Summary to button", "16", "space.4"]],
    width: [["The form", "Up to 480"], ["Button", "Full width, always"]],
    journeys: [["Checkout, step Payment", "/journeys/checkout"]], alsoIn: [],
    history: [["5 Dec", "Pix first"], ["1 Sep", "Renamed from Payment method"]] },
];
export const findPattern = (id: string) => patternDefs.find((p) => p.id === id);
export type PatternState = string;

const pascal = (s: string) => s.replace(/(^|[\s-])(\w)/g, (_, __, x: string) => x.toUpperCase()).replace(/[\s-]/g, "");
/** How the components are put together, for each channel. Generated from the parts, so it cannot drift from the drawing. */
export function patternCode(p: PatternDef, ch: "web" | "ios" | "android") {
  const n = pascal(p.name);
  const line = (x: PatternPart) => ch === "web" ? `  <${pascal(x.comp)} for="${x.for}" />` : ch === "ios" ? `  Roda${pascal(x.comp)}("${x.for}")` : `  Roda${pascal(x.comp)}(label = "${x.for}")`;
  const open = ch === "web" ? `<${n}>` : ch === "ios" ? `${n} {` : `${n} {`;
  const close = ch === "web" ? `</${n}>` : "}";
  return [open, ...p.parts.map(line), close].join("\n");
}
/** What an agent gets for the pattern. */
export function patternYaml(p: PatternDef) {
  return `id: pattern.${p.id}
type: pattern
group: ${p.group.toLowerCase()}
owner: ${p.team.replace("the ", "team.").replace(" team", "").toLowerCase()}
solves: ${p.purpose}
use_when: ${p.use[0][1]}
not_for: ${p.use[1][1]}
built_with:            # in this order
${p.parts.map((x) => `  ${x.n}: component.${x.comp.toLowerCase().replace(/\s+/g, "-")}   ${x.for}`).join("\n")}
rules:
${p.rules.map(([r, why, l]) => `  - ${l.toLowerCase()}: ${r}\n    why: ${why}`).join("\n")}
specs:
${p.spacing.map(([l, , t]) => `  ${l.toLowerCase().replace(/\s+/g, "_")}: ${t}`).join("\n")}
states: [${p.states.map(([, l]) => l.toLowerCase()).join(", ")}]
used_in: [${p.journeys.map(([j]) => j).join(", ")}]
code: one per channel, read with gloo_get`;
}

const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);

/** The same graph as on a component and a journey: the components it is made of on the left, the journeys and patterns
 *  that use it on the right. Components come from the parts, so the graph can't drift from the drawing. */
export function patternRel(p: PatternDef): Rel {
  const parts = new Map<string, number[]>();
  for (const x of p.parts) parts.set(x.comp, [...(parts.get(x.comp) ?? []), x.n]);
  const comp = ([c, ns]: [string, number[]]): RelNode => ({ name: c, kind: "comp", line: ns.length > 1 ? `Parts ${and(ns.map(String))}` : `Part ${ns[0]}`, route: rodaRoute(c), variants: "", more: "",
    says: `${p.name} uses ${c} as ${ns.length > 1 ? `parts ${and(ns.map(String))}` : `part ${ns[0]}`}.`, rows: [["Parts", and(ns.map(String))], ["Channels", "Web, iOS, Android"]] });
  const journey = ([label, route]: [string, string]): RelNode => {
    const [j, step] = label.split(", step ");
    return { name: j, kind: "prod", line: `Step ${step}`, times: 1, route, variants: "", more: "", says: `${j} uses ${p.name} in the ${step} step.`, rows: [["Step", step], ["Channels", "Web, iOS, Android"]] };
  };
  const other = (x: string): RelNode => ({ name: x, kind: "pat", line: "Built on it", times: 1, variants: "", more: "", says: `${x} is built on ${p.name}.`, rows: [["Channels", "Web"]] });
  const usedBy: RelGroup[] = [{ title: "Journeys", kind: "prod", nodes: p.journeys.map(journey) }];
  if (p.alsoIn.length) usedBy.push({ title: "Patterns", kind: "pat", nodes: p.alsoIn.map(other) });
  return {
    uses: [{ title: "Components", kind: "comp", nodes: [...parts].map(comp) }],
    usedBy,
    principles: [["Everyone can use it", "Why every part is checked for contrast and focus", "/principles"], ["One primary action per view", "Why it has one primary button", "/principles/one-primary"]],
    decisions: ["one-primary"],
    titles: [`${p.name} uses`, `Uses ${p.name}`],
  };
}
