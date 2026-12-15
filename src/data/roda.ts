// Roda's components with a full page (handoff 15, Part 3). Button keeps its own deeper page; these 23 share one template.
// Guidelines here are demo content written for the prototype (not designed yet, see the handoff).
import type { Rel, RelGroup, RelNode } from "./decisions.ts";
import { semantic } from "./system.ts";

/** A price as Brazilians read it: R$, a space, a dot for thousands, a comma for cents, no cents when round. */
export const reais = (n: number) => {
  const [i, c] = n.toFixed(2).split(".");
  return "R$\u00a0" + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (c === "00" ? "" : "," + c);
};

export type Rule = [rule: string, why: string];
export type RodaComp = {
  slug: string; name: string; group: string; purpose: string; version: string; places: number;
  useWhen: string; avoid: string;
  must: Rule; should?: Rule;
  dd: [doText: string, dontText: string];
  props: [name: string, values: string, def: string][];
  states: [state: string, what: string][];
  tokens: string[]; madeOf?: string[];
  /** A section only this component needs: content rules, keyboard, channels or accessibility. */
  extra?: { title: string; rows: [string, string][] };
  channels: string; history: [string, string][];
};

/** The five patterns built in Part 4, and the components they are built from (the approved sheet). */
export const rodaPatterns: { name: string; route: string; comps: string[] }[] = [
  { name: "Product list with filters", route: "/patterns/product-list", comps: ["Search field", "Chip", "Select", "Product card", "Breadcrumb"] },
  { name: "Buy box", route: "/patterns/buy-box", comps: ["Image gallery", "Price", "Rating", "Color swatches", "Size picker", "Quantity stepper", "Button", "Accordion"] },
  { name: "Bag", route: "/patterns/bag", comps: ["Cart item", "Quantity stepper", "Order summary", "Button", "Notice"] },
  { name: "Address form", route: "/patterns/address-form", comps: ["Input", "Select", "Checkbox", "Button", "Steps"] },
  { name: "Payment", route: "/patterns/payment", comps: ["Radio", "Input", "Order summary", "Button", "Steps", "Dialog"] },
];
/** Patterns in the list that are not built yet but use a component. Toast is in none, on purpose. */
const otherPatterns: Record<string, string[]> = { Menu: ["Saved addresses", "Order history"], Dialog: ["Confirm"], Notice: ["Error message"], Input: ["Sign in form"] };

const C = (...xs: string[]) => xs.map((x) => "color." + x);
export const rodaComps: RodaComp[] = [
  // ---------- Basics ----------
  { slug: "input", name: "Input", group: "Basics", purpose: "One line of text, with its label.", version: "3.1.0", places: 11,
    useWhen: "A person types a short answer: a name, a postcode, a card number.", avoid: "There are under six known answers. Use Radio or Select.",
    must: ["Every Input has a visible label", "A placeholder disappears as soon as someone types, and screen readers often skip it."],
    should: ["Say what is wrong and how to fix it, under the field", "People fix an error faster when the message sits where they look."],
    dd: ["Postcode, with the label above and an example under it", "A placeholder that says “Postcode” and no label"],
    props: [["label", "text, always shown", "none"], ["type", "text, email, number, tel", "text"], ["help", "text under the field", "none"], ["error", "text, replaces help", "none"]],
    states: [["Default", "Outline in the default border"], ["Focus", "Info blue ring, 2 pixels"], ["Error", "Danger outline, message under it"], ["Disabled", "Sunken fill, tertiary text"]],
    tokens: [...C("surface.raised", "border.default", "text.primary", "text.secondary", "focus.ring", "status.danger.foreground"), "radius.md", "size.control.md", "type.body"],
    channels: "Web, iOS, Android", history: [["2 Dec", "Error message moved under the field"], ["14 Oct", "3.0.0, label is required"]] },
  { slug: "checkbox", name: "Checkbox", group: "Basics", purpose: "Any number of choices, each one on or off.", version: "2.0.2", places: 6,
    useWhen: "Each choice stands alone, like “Save this address”.", avoid: "Only one can be picked. Use Radio.",
    must: ["The label is clickable, not only the box", "A 20 pixel box is too small to hit on a phone; the label makes the target big enough."],
    dd: ["Save this address for next time", "Uncheck this if you don't want us not to save it"],
    props: [["label", "text", "none"], ["checked", "on or off", "off"], ["disabled", "on or off", "off"]],
    states: [["Off", "Outline in the strong border"], ["On", "Selected fill with a check"], ["Focus", "Info blue ring"], ["Disabled", "Tertiary text"]],
    tokens: [...C("selected.background", "selected.foreground", "border.strong", "focus.ring"), "radius.sm", "type.body"],
    channels: "Web, iOS, Android, Slack", history: [["30 Sep", "Label became part of the target"]] },
  { slug: "radio", name: "Radio", group: "Basics", purpose: "One choice from a few, all in view.", version: "2.1.0", places: 4,
    useWhen: "Two to five choices a person should compare, like delivery options.", avoid: "There are more than five. Use Select.",
    must: ["One option is picked from the start, or the question says why not", "An empty group looks optional, and people skip it."],
    dd: ["Standard delivery, picked, with its date under it", "Three options and none picked, with no reason"],
    props: [["options", "label and an optional line under it", "none"], ["value", "one option", "the first"]],
    states: [["Off", "Ring in the strong border"], ["On", "Thick ring in the selected color"], ["Focus", "Info blue ring"]],
    tokens: [...C("selected.background", "border.strong", "text.secondary", "focus.ring"), "radius.full", "type.body"],
    channels: "Web, iOS, Android", history: [["8 Sep", "A line under each option"]] },
  { slug: "select", name: "Select", group: "Basics", purpose: "One choice from a list that is too long to show.", version: "2.2.0", places: 7,
    useWhen: "More than five choices, like a state or a sort order.", avoid: "Five or fewer. Show them with Radio or Chip.",
    must: ["Uses the system's own list on phones", "People know their phone's picker, and it works with their screen reader."],
    dd: ["State, with the 27 states of Brazil", "Size as a Select, hiding which sizes are sold out"],
    props: [["label", "text", "none"], ["options", "a list", "none"], ["value", "one option", "none"]],
    states: [["Closed", "Like an Input, with a chevron"], ["Open", "The system list"], ["Disabled", "Tertiary text"]],
    tokens: [...C("surface.raised", "border.default", "text.primary", "focus.ring"), "radius.md", "size.control.md"],
    channels: "Web, iOS, Android", history: [["20 Oct", "Sort order uses Select in the product list"]] },
  { slug: "dialog", name: "Dialog", group: "Basics", purpose: "Asks for a decision before going on.", version: "3.0.1", places: 5,
    useWhen: "A choice can't wait, like confirming a payment or leaving a filled form.", avoid: "It is only information. Use Notice.",
    must: ["The confirm button names the action", "“Pay R$ 1.198” is clear; “OK” makes people read the whole dialog again."],
    dd: ["Pay R$ 1.198 and Not now", "OK and Cancel"],
    props: [["title", "a question", "none"], ["body", "text", "none"], ["actions", "one primary and one secondary Button", "none"]],
    states: [["Open", "Over the page, focus inside"], ["Closing", "Focus goes back where it was"]],
    tokens: [...C("surface.overlay", "text.primary", "text.secondary"), "radius.xl", "elevation.3"], madeOf: ["Button"],
    channels: "Web, iOS, Android", history: [["12 Nov", "Focus returns to the control that opened it"]] },
  { slug: "menu", name: "Menu", group: "Basics", purpose: "A short list of actions, opened on demand.", version: "2.3.1", places: 8,
    useWhen: "A few actions on one thing, like edit or delete an address.", avoid: "It is navigation. Use links.",
    must: ["Arrow keys move through it and Escape closes it", "Menu keyboard order failed this rule on 3 Nov and cost health points."],
    dd: ["Edit, Make default, Delete in danger text, last", "Delete first, in the same color as the rest"],
    props: [["items", "label and an optional tone", "none"], ["trigger", "a Button", "none"]],
    states: [["Closed", "Only the trigger shows"], ["Open", "Overlay surface, first item focused"]],
    tokens: [...C("surface.overlay", "surface.sunken", "text.primary", "status.danger.foreground"), "radius.lg", "elevation.2"], madeOf: ["Button"],
    extra: { title: "Keyboard", rows: [["Enter or Space", "Opens it on the trigger"], ["Up and Down", "Move between items"], ["Escape", "Closes it, focus back on the trigger"]] },
    channels: "Web, iOS, Android, Slack", history: [["Today", "Keyboard order fixed. Health is back to 92"], ["3 Nov", "Keyboard order was failing a must rule"]] },
  // ---------- Small pieces ----------
  { slug: "search-field", name: "Search field", group: "Small pieces", purpose: "Finds products by name.", version: "1.2.0", places: 3,
    useWhen: "At the top of a list, or in the header of the store.", avoid: "Filtering by a fixed set. Use Chip.",
    must: ["Says what can be found", "“Find shoes and clothes” tells people what the store has before they type."],
    dd: ["Find shoes and clothes", "Search…"],
    props: [["placeholder", "what can be found", "Find shoes and clothes"], ["value", "text", "empty"]],
    states: [["Empty", "Placeholder in secondary text"], ["Typing", "A clear button appears"], ["Focus", "Info blue ring"]],
    tokens: [...C("surface.raised", "border.default", "text.secondary", "focus.ring"), "radius.md", "size.control.md"], madeOf: ["Icon"],
    channels: "Web, iOS, Android", history: [["2 Nov", "Clear button added"]] },
  { slug: "chip", name: "Chip", group: "Small pieces", purpose: "A short choice or filter, on or off.", version: "1.4.0", places: 6,
    useWhen: "Filters a person turns on and off, like Running or On sale.", avoid: "A status that can't be changed. Use Badge.",
    must: ["A chip that is on says so with a check, not only a color", "Color alone fails people who don't see the difference."],
    dd: ["Running, on, with a check", "Running, on, only darker"],
    props: [["label", "one or two words", "none"], ["on", "on or off", "off"]],
    states: [["Off", "Raised with a border"], ["On", "Selected fill and a check"]],
    tokens: [...C("selected.background", "selected.foreground", "border.default", "surface.raised"), "radius.full", "size.control.sm"], madeOf: ["Icon"],
    channels: "Web, iOS, Android", history: [["8 Sep 2025", "Chip for filters, 1.0.0"]] },
  { slug: "breadcrumb", name: "Breadcrumb", group: "Small pieces", purpose: "Where this page sits in the store.", version: "1.0.3", places: 4,
    useWhen: "Pages two levels deep or more, like Sneakers in Men.", avoid: "The home page, or a flow like checkout. Use Steps.",
    must: ["The last item is the current page and is not a link", "A link to the page you are on goes nowhere."],
    dd: ["Ginga, Men, Sneakers", "Home > Products > Category > Subcategory > Sneakers"],
    props: [["items", "two to four pages", "none"]],
    states: [["Link", "Secondary text"], ["Current", "Primary text, semibold"]],
    tokens: [...C("text.secondary", "text.primary", "text.tertiary"), "type.label"], madeOf: ["Icon"],
    channels: "Web", history: [["1 Oct", "Current page is no longer a link"]] },
  { slug: "accordion", name: "Accordion", group: "Small pieces", purpose: "Sections that open one at a time.", version: "1.1.0", places: 5,
    useWhen: "Details most people skip, like care or materials.", avoid: "What everyone needs, like the price. Keep that in view.",
    must: ["The size guide is never only inside an accordion", "Fit is the first question in our research; hiding it costs sales."],
    dd: ["Materials, Care, Delivery and returns", "Price and sizes hidden in a closed section"],
    props: [["items", "title and content", "none"], ["open", "which one starts open", "the first"]],
    states: [["Closed", "Title and a chevron"], ["Open", "Content in secondary text"]],
    tokens: [...C("border.default", "text.primary", "text.secondary"), "size.control.lg"], madeOf: ["Icon"],
    channels: "Web, iOS, Android", history: [["5 Nov", "Only one section opens at a time"]] },
  { slug: "steps", name: "Steps", group: "Small pieces", purpose: "Where the person is in a flow.", version: "1.0.0", places: 2,
    useWhen: "Checkout, or any flow of three to five steps.", avoid: "One-page forms. A title is enough.",
    must: ["Steps are named, not only numbered", "“Address” tells people what is next; “2” does not."],
    dd: ["Bag, Address, Payment", "1, 2, 3"],
    props: [["steps", "names", "none"], ["at", "the current step", "0"]],
    states: [["Done", "A check"], ["Now", "Selected fill, semibold"], ["Next", "Tertiary text"]],
    tokens: [...C("selected.background", "border.default", "text.tertiary")], madeOf: ["Icon"],
    channels: "Web, iOS, Android", history: [["20 Nov", "1.0.0, for checkout"]] },
  { slug: "notice", name: "Notice", group: "Small pieces", purpose: "A short message about one part of the page.", version: "2.0.0", places: 6,
    useWhen: "Something to know before acting, like free delivery from R$ 299.", avoid: "It needs an answer. Use Dialog.",
    must: ["The tone matches what happened: info, success, warning or danger", "A red notice for good news teaches people to ignore red."],
    should: ["Its action, if any, is never primary", "The page already has its one primary action."],
    dd: ["Add R$ 50 more for free delivery", "A danger notice that says your bag was saved"],
    props: [["tone", "info, success, warning, danger", "info"], ["title", "one sentence", "none"]],
    states: [["Info", "Info background"], ["Success", "Success background"], ["Warning", "Warning background"], ["Danger", "Danger background, read out at once"]],
    tokens: [...C("status.info.background", "status.success.background", "status.warning.background", "status.danger.background"), "radius.md"], madeOf: ["Icon"],
    channels: "Web, iOS, Android, Slack", history: [["9 Dec", "Renamed from Banner"]] },
  // ---------- Product ----------
  { slug: "product-card", name: "Product card", group: "Product", purpose: "A product, its price and a way to open it.", version: "2.4.0", places: 9,
    useWhen: "Any list of products: search, a section, related products.", avoid: "One product on its own page. Use Buy box.",
    must: ["The whole card opens the product, and only the name is a link", "One link per card keeps screen readers from reading each product three times."],
    dd: ["New on the photo, name, rating, price", "Two badges and a sale price on top of each other"],
    props: [["product", "name, price, photo", "none"], ["badge", "New, Sale or none", "none"], ["rating", "shown when there are 5 or more reviews", "none"]],
    states: [["Default", "Raised with a subtle edge"], ["Hover", "Strong edge"], ["Sold out", "Badge says Sold out"]],
    tokens: [...C("surface.raised", "surface.sunken", "border.subtle"), "radius.lg", "type.title.3"], madeOf: ["Badge", "Price", "Rating"],
    channels: "Web, iOS, Android, Agents", history: [["18 Nov", "Rating shows only with 5 or more reviews"], ["30 Sep", "Card gains a quiet variant"]] },
  { slug: "price", name: "Price", group: "Product", purpose: "What it costs, and how to pay it.", version: "1.3.0", places: 14,
    useWhen: "Anywhere a price shows.", avoid: "Totals with several lines. Use Order summary.",
    must: ["Prices are in reais: R$, a space, a dot for thousands, a comma for cents", "R$ 1.198,90 is how every Brazilian reads a price."],
    should: ["A sale price sits before the old one, and the old one is crossed out", "People read the price they pay first."],
    dd: ["R$ 599, or 10 of R$ 59,90, no interest", "$599.00 or BRL 599"],
    props: [["value", "a number", "none"], ["old", "the price before a sale", "none"], ["parts", "instalments, up to 10", "none"], ["size", "sm, md, lg", "md"]],
    states: [["Full price", "One number"], ["On sale", "New price, then the old one crossed out"], ["Instalments", "A line under it"]],
    tokens: [...C("text.primary", "text.secondary", "text.tertiary"), "type.title.3", "type.caption"],
    extra: { title: "Content rules", rows: [["Currency", "R$ and a space before the number: R$ 599"], ["Thousands and cents", "A dot for thousands, a comma for cents: R$ 1.198,90"], ["Round prices", "No cents when there are none: R$ 599, not R$ 599,00"], ["Sale", "Sale price first, old price after it, crossed out"], ["Instalments", "“or 10 of R$ 59,90, no interest”. Up to 10, and only without interest"]] },
    channels: "Web, iOS, Android, Slack, Agents", history: [["1 Dec", "Instalments line added"], ["6 Oct", "Round prices show no cents"]] },
  { slug: "badge", name: "Badge", group: "Product", purpose: "A short status on an item: New, Sale, Last ones.", version: "2.1.0", places: 12,
    useWhen: "One word that changes how people see a product.", avoid: "A filter people can turn off. Use Chip.",
    must: ["Limão is a fill, always with Areia 900 text, never text on its own", "Limão text on white is 1.3 to 1. As a fill with Areia 900 text it is 13 to 1."],
    dd: ["New, Areia 900 on Limão", "New, in Limão text on white"],
    props: [["tone", "accent, neutral, sale", "accent"], ["label", "one word", "none"]],
    states: [["Accent", "Limão in Ginga, Carvão in Joga, Jeans 100 in Rua"], ["Neutral", "Neutral status"], ["Sale", "Danger status"]],
    tokens: [...C("status.accent.background", "status.accent.foreground", "status.neutral.background", "status.danger.background"), "radius.sm", "size.badge"],
    channels: "Web, iOS, Android, Slack", history: [["9 Dec", "Accent is Limão in Ginga"]] },
  { slug: "rating", name: "Rating", group: "Product", purpose: "What buyers thought of a product.", version: "1.2.0", places: 6,
    useWhen: "A product with 5 or more reviews.", avoid: "Fewer than 5 reviews. Say nothing.",
    must: ["Stars always come with the number and the count", "Stars alone can't be read by a screen reader, and 5 stars from 2 people means little."],
    dd: ["4,6 (128)", "Five stars, no number"],
    props: [["value", "0 to 5, one decimal", "none"], ["count", "how many reviews", "none"]],
    states: [["Web", "Stars, the number and the count"], ["Chat", "A sentence"]],
    tokens: [...C("text.primary", "border.default", "text.secondary"), "type.caption"],
    extra: { title: "Each channel", rows: [["Web, iOS, Android", "Five stars, the number with a comma, and the count: 4,6 (128)"], ["Slack and AI chat", "A sentence: “Rated 4,6 out of 5 by 128 buyers.”"], ["Agents over MCP", "The numbers: rating 4.6, count 128"]] },
    channels: "Web, iOS, Android, Slack, Agents", history: [["18 Nov", "A sentence in chat"]] },
  { slug: "size-picker", name: "Size picker", group: "Product", purpose: "One size, from what is in stock.", version: "1.5.0", places: 3,
    useWhen: "Shoes and clothes, on the product page.", avoid: "More than 16 sizes. Use Select with the sold out ones marked.",
    must: ["Sold out sizes stay visible, crossed out, and can't be picked", "Hiding them makes people think the size doesn't exist and look elsewhere."],
    should: ["Say “Only 1 left” in words, not only with a dot", "The dot is a hint; the words are what people read."],
    dd: ["40 picked, 42 crossed out, “Only 1 left in 41”", "42 removed from the list"],
    props: [["sizes", "each with in stock, sold out or last one", "none"], ["value", "one size", "none"]],
    states: [["In stock", "Raised with a border"], ["Selected", "Selected fill"], ["Sold out", "Crossed out, sunken, can't be picked"], ["Last one", "A warning dot, and a line in words when picked"]],
    tokens: [...C("selected.background", "selected.foreground", "surface.sunken", "border.default", "status.warning.foreground"), "radius.md", "size.control.md"],
    extra: { title: "Keyboard", rows: [["Tab", "Into the group, on the picked size"], ["Left and Right", "Move and pick, skipping sold out sizes"]] },
    channels: "Web, iOS, Android", history: [["2 Dec", "Last one says so in words"], ["10 Oct", "Sold out sizes stay visible"]] },
  { slug: "color-swatches", name: "Color swatches", group: "Product", purpose: "One color, chosen by its name.", version: "1.1.0", places: 3,
    useWhen: "A product comes in two to eight colors.", avoid: "One color. Say it in the name.",
    must: ["Every color has a name, on screen and for screen readers", "A dot alone fails people who don't see color, and “the green one” is how people talk."],
    dd: ["Color: Areia, and each dot named", "Four dots and no names"],
    props: [["colors", "a name and a color each", "none"], ["value", "one color", "the first"]],
    states: [["Default", "Dot with a thin edge"], ["Selected", "A ring in the text color, and the name above"]],
    tokens: [...C("text.primary", "border.default"), "radius.full", "size.control.sm"],
    extra: { title: "Accessibility", rows: [["Name on screen", "“Color: Areia” above the dots, updated on every pick"], ["Name for screen readers", "Each dot is a radio named for its color"], ["Contrast", "Light colors keep a thin edge so they show on any surface"]] },
    channels: "Web, iOS, Android", history: [["2 Dec", "Every dot has a name"]] },
  { slug: "quantity-stepper", name: "Quantity stepper", group: "Product", purpose: "How many of one product.", version: "1.0.2", places: 2,
    useWhen: "In the bag, and on the product page when people buy more than one.", avoid: "Numbers over 10. Use Input.",
    must: ["Never goes under 1 or over what is in stock", "Zero is a remove, which has its own button and can be undone."],
    dd: ["1, with minus off and plus on", "0, with a minus still on"],
    props: [["value", "1 to stock", "1"], ["max", "what is in stock", "5"]],
    states: [["Default", "Minus, number, plus"], ["At 1", "Minus off"], ["At the most", "Plus off"]],
    tokens: [...C("surface.raised", "border.default", "text.primary", "text.tertiary"), "radius.md", "size.control.md"], madeOf: ["Icon"],
    extra: { title: "Keyboard", rows: [["Tab", "To minus, the number, then plus"], ["Up and Down", "On the number, one more or one less"], ["Typing", "A number, kept between 1 and the stock"]] },
    channels: "Web, iOS, Android", history: [["25 Nov", "Typing works, kept within stock"]] },
  { slug: "image-gallery", name: "Image gallery", group: "Product", purpose: "Photos of one product.", version: "1.2.1", places: 2,
    useWhen: "The product page, with two to eight photos.", avoid: "A list of products. One photo per card.",
    must: ["Every photo can be reached with the keyboard, and the count is said", "“Photo 2 of 4” tells people how much there is to see."],
    dd: ["Arrows, thumbnails and 2 of 4", "Photos that change by themselves"],
    props: [["photos", "two to eight", "none"], ["name", "the product, for the label", "none"]],
    states: [["Default", "First photo, thumbnails under it"], ["Focus", "Info blue ring on the gallery"]],
    tokens: [...C("surface.sunken", "surface.raised", "text.primary"), "radius.lg", "elevation.1"], madeOf: ["Icon"],
    extra: { title: "Keyboard", rows: [["Tab", "Into the gallery"], ["Left and Right", "Previous and next photo"], ["Buttons", "The arrows work with Enter and Space too"]] },
    channels: "Web, iOS, Android", history: [["12 Nov", "Photo count said in words"]] },
  // ---------- Bag ----------
  { slug: "cart-item", name: "Cart item", group: "Bag", purpose: "One product in the bag.", version: "1.3.0", places: 2,
    useWhen: "In the bag and in the order summary.", avoid: "A product people haven't chosen yet. Use Product card.",
    must: ["Size and color are always shown", "Most returns at Ginga are the wrong size; people check it here."],
    dd: ["Roda Low, Size 40, Areia", "Roda Low, with size hidden behind Details"],
    props: [["product", "name, price, photo", "none"], ["size", "text", "none"], ["color", "text", "none"], ["quantity", "a number", "1"]],
    states: [["Default", "Photo, name, size and color, stepper"], ["Last one", "A warning notice under it"]],
    tokens: [...C("surface.sunken", "text.primary", "text.secondary", "text.link"), "radius.md"], madeOf: ["Quantity stepper", "Price"],
    channels: "Web, iOS, Android", history: [["2 Dec", "Size and color always shown"]] },
  { slug: "order-summary", name: "Order summary", group: "Bag", purpose: "What the bag costs, line by line.", version: "1.2.0", places: 3,
    useWhen: "Beside the bag and at payment.", avoid: "One product. Use Price.",
    must: ["Delivery is shown before payment, even when it is free", "A cost that appears at the end is the first reason people leave."],
    dd: ["Subtotal, Delivery Free, Total", "Total only, delivery added on the next page"],
    props: [["lines", "label and amount", "none"], ["total", "a number", "none"], ["parts", "instalments", "none"]],
    states: [["Default", "Lines, then the total"], ["Free delivery", "Free in success text"]],
    tokens: [...C("text.primary", "text.secondary", "border.default", "status.success.foreground")], madeOf: ["Price"],
    channels: "Web, iOS, Android, Agents", history: [["28 Nov", "Delivery shown before payment"]] },
  // ---------- Unused ----------
  { slug: "toast", name: "Toast", group: "Feedback", purpose: "A short message that leaves by itself.", version: "1.0.4", places: 0,
    useWhen: "A quiet confirmation, like an item added to the bag, with Undo.", avoid: "Anything people must read. It leaves by itself.",
    must: ["Never the only place an error is said", "It disappears after 5 seconds, often before people read it."],
    dd: ["Added to bag, with Undo", "Payment failed, in a toast"],
    props: [["message", "one short sentence", "none"], ["action", "one word, like Undo", "none"]],
    states: [["Shown", "Bottom of the screen, 5 seconds"], ["Leaving", "Fades out"]],
    tokens: [...C("text.primary", "surface.raised"), "radius.md", "elevation.2"], madeOf: ["Button"],
    channels: "Web, iOS, Android", history: [["Today", "Health: not used for 90 days"], ["4 Aug 2025", "1.0.0"]] },
];

export const findRoda = (slug: string) => rodaComps.find((c) => c.slug === slug);
export const rodaRoute = (name: string) => (name === "Button" ? "/components/button" : rodaComps.some((c) => c.name === name) ? "/components/" + slugOf(name) : undefined);
export const slugOf = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

const semName = (path: string) => semantic.flatMap(([, xs]) => xs).find(([, p]) => p === path)?.[0];
const FOUND: Record<string, [string, string]> = { radius: ["/foundations/radius", "Corner"], size: ["/foundations/size", "Size"], type: ["/foundations/type", "Type"], elevation: ["/foundations/elevation", "Elevation"], space: ["/foundations/spacing", "Space"] };
function tokenNode(path: string, comp: string): RelNode {
  const color = path.startsWith("color.");
  const p = color ? path.slice(6) : path;
  const name = color ? semName(p) ?? p : `${FOUND[p.split(".")[0]]?.[1] ?? "Token"}, ${p.split(".").slice(1).join(" ")}`;
  return { name, kind: "tok", line: p, route: color ? "/foundations/color/" + p : FOUND[p.split(".")[0]]?.[0], variants: "All", more: "", says: `${comp} uses ${name}.` };
}
const compNode = (name: string, line: string, says: string, times = 1): RelNode => ({ name, kind: "comp", line, route: rodaRoute(name), variants: "All", more: "Web, iOS, Android", times, says });

/** Relationships for a component: what it is made of and the tokens it uses; who is made of it and the patterns that use it. */
export function rodaRel(slug: string): Rel {
  const c = findRoda(slug)!;
  const uses: RelGroup[] = [];
  if (c.madeOf?.length) uses.push({ title: "Components", kind: "comp", nodes: c.madeOf.map((m) => compNode(m, `Part of ${c.name}`, `${c.name} is made of ${m}.`)) });
  uses.push({ title: "Tokens", kind: "tok", nodes: c.tokens.map((t) => tokenNode(t, c.name)) });
  const inComps = rodaComps.filter((x) => x.madeOf?.includes(c.name));
  const inPats = rodaPatterns.filter((p) => p.comps.includes(c.name));
  const others = otherPatterns[c.name] ?? [];
  const usedBy: RelGroup[] = [];
  if (inComps.length) usedBy.push({ title: "Components", kind: "comp", nodes: inComps.map((x) => compNode(x.name, `Made of ${c.name}`, `${x.name} is made of ${c.name}.`)) });
  if (inPats.length || others.length) usedBy.push({ title: "Patterns", kind: "pat", nodes: [
    ...inPats.map((p): RelNode => ({ name: p.name, kind: "pat", line: "Built from it", route: p.route, variants: "All", more: "Web, iOS, Android", says: `${p.name} uses ${c.name}.` })),
    ...others.map((p): RelNode => ({ name: p, kind: "pat", line: "Uses it", variants: "All", more: "Web", says: `${p} uses ${c.name}.` })),
  ] });
  return { uses, usedBy, principles: [["Everyone can use it", "Every Roda component meets WCAG 2.2 AA", "/principles"], ["Tokens, never raw values", "Its colors and sizes all come from tokens", "/principles"]], decisions: ["focus-blue", "corner-theme"] };
}
/** A component that no pattern and no other component uses: what Health lists as not used. */
export const unused = () => rodaComps.filter((c) => rodaRel(c.slug).usedBy.length === 0).map((c) => c.name);
