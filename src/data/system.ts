// Demo content for the system pages: Overview, Health, Principles, Foundations, Color and the Components list.
// Numbers stay consistent across pages: 43 components, 214 tokens, 9 principles, 3 themes, health 92.
import comps from "./components.json" with { type: "json" };

export const counts = { components: 43, tokens: 214, principles: 9, themes: 3 };

// ---------- Overview ----------
export const changedSince: [string, string, string][] = [
  ["Card has 2 new rules you must follow", "Usage rules rewritten by Docs agent for Marta, approved by Ana", "Ships Thursday"],
  ["Ginga Joga has Brasa 600", "A darker orange for white text, from the Joga team, approved by you", "Ships Thursday"],
  ["Menu 1.4.0 is out", "Keyboard order fixed. Released on Tuesday", "Released"],
];
export const nextRelease: [string, string, string][] = [
  ["Input", "Placeholder contrast fixed in Rua dark", "Fix"],
  ["Tokens", "Brasa 600 for Ginga Joga", "New"],
  ["Card", "Usage rules rewritten, with 2 new musts", "Docs"],
];
export const aboutRoda: [string, string][] = [
  ["What it is for", "One calm, accessible look across every Ginga product"],
  ["Themes", "Ginga, Ginga Joga, Ginga Rua"],
  ["Who decides", "DesignOps. Ana reviews components."],
];

// ---------- Health ----------
export type Issue = { pts: number; title: string; why: string; action: string; result: string };
export const issues: Issue[] = [
  { pts: 3, title: "Button on iOS is 1 release behind", why: "SwiftUI is on 2.2.0, everything else on 2.3.0. The iOS app shows the old focus ring.",
    action: "Ask Gloo to update it", result: "Gloo drafted the update. It is a proposal waiting on Ana." },
  { pts: 3, title: "“One primary button per view” was overridden 3 times this month", why: "All three in Checkout. The rule may be out of date.",
    action: "Review the rule", result: "A review of the rule is open, with the 3 overrides attached. It waits on you." },
  { pts: 2, title: "Toast is not used anywhere", why: "No pattern, product or component has used it for 90 days.",
    action: "Propose to deprecate it", result: "A proposal to deprecate Toast is open. It waits on Ana." },
];
export type R3 = [string, string, string, boolean?];
export const areas: { summary: string; rows: R3[]; note?: string }[] = [
  { summary: "Up to date. 42 of 43 components match their latest version everywhere", rows: [
    ["Button", "iOS, SwiftUI is on 2.2.0", "1 behind", true], ["Web, React", "All 43 components", "Fine"], ["Android, Compose", "All 43 components", "Fine"],
    ["Slack and AI chat", "The 12 components that have these versions", "Fine"]] },
  { summary: "In sync. Figma and code agree with Gloo", rows: [
    ["Figma", "Roda Components library, checked 20 minutes ago", "Fine"], ["Code", "ginga/web, ginga/ios, ginga/android, checked on every push", "Fine"],
    ["Waiting", "1 change from Figma is a proposal in review, so it does not count against sync", "Fine"]] },
  { summary: "Rules. 1 rule is overridden often, the rest are followed", rows: [
    ["One primary button per view", "Overridden 3 times, all in Checkout", "Look", true], ["Contrast", "Every component passes in all 3 themes, light and dark", "Fine"],
    ["Must rules", "27 rules, checked on every proposal", "Fine"]] },
  { summary: "In use. 42 of 43 components are used", rows: [["Toast", "Not used for 90 days. No pattern uses it", "Unused", true], ["Most used", "Button in 14 places, Input in 11, Product card in 9", ""]] },
  { summary: "Documented. Every component has usage rules and examples", rows: [], note: "Checked by the Docs agent after every release. It proposes what is missing, and a person approves." },
];
export const byComponent: R3[] = [["Button", "iOS is behind, 1 rule overridden often", "−6", true], ["Toast", "Not used anywhere", "−2", true], ["41 others", "Nothing to look at", ""]];
export const healthHistory: R3[] = [["Today", "Menu was fixed. 3 things left.", "92"], ["18 Nov", "Button 2.3.0 shipped. iOS did not follow.", "93"], ["3 Nov", "Menu keyboard order was failing a must rule", "89"]];

// ---------- Principles ----------
export type Principle = { id: string; say: string; why: string; level: "always" | "aim"; fromOrg?: boolean; exceptions?: number };
export const principles: Principle[] = [
  { id: "everyone", say: "Everyone can use it", why: "Everything meets WCAG 2.2 AA, so nobody is locked out of a Ginga product.", level: "always", fromOrg: true },
  { id: "focus", say: "Focus is always visible", why: "People who use a keyboard need to see where they are.", level: "always" },
  { id: "one-primary", say: "One primary action per view", why: "It marks the thing the person came to do.", level: "always", exceptions: 3 },
  { id: "tokens", say: "Tokens, never raw values", why: "It keeps every theme and dark mode working.", level: "always" },
  { id: "plain", say: "Say it in plain words", why: "People scan. Short, familiar words get read.", level: "aim", fromOrg: true },
  { id: "calm", say: "Calm by default", why: "Color and motion are for what needs attention.", level: "aim" },
  { id: "same", say: "Same thing, same place", why: "What people learn on one screen should work on the next.", level: "aim" },
  { id: "touch", say: "Comfortable to touch", why: "Targets are at least 44 by 44, so a thumb is enough.", level: "aim" },
  { id: "motion", say: "Motion respects the person", why: "Anything that moves can be turned off.", level: "aim" },
];
export const onePrimary = {
  fails: [["Fails", "More than one primary Button in the same view"], ["Fails", "A primary Button inside a Toolbar or a Menu"], ["Passes", "A Dialog with its own primary, over a page that has one"]] as [string, string][],
  followedBy: [["Button", "One primary variant in a view"], ["Dialog", "One primary in its footer. A dialog is its own view"], ["Form", "One submit action"],
    ["Notice", "Its action is never primary"], ["Empty state", "One primary to get started"], ["Card", "No primary inside a card in a list"]] as [string, string][],
  patterns: [["Payment step", "2 exceptions this month", "Look", true], ["Review order", "1 exception this month", "Look", true], ["Address form", "", "Fine"], ["Order confirmed", "", "Fine"]] as R3[],
  exceptions: [["Payment step, two filled buttons", "Marta, 28 Nov. “Pay now and Pay with Pix carry the same weight.”"],
    ["Payment step, saved card", "Marta, 21 Nov. “Use saved card must be as visible as Pay now.”"],
    ["Review order, two filled buttons", "Rafa, 12 Nov. “Edit and Confirm tested better as equals.”"]] as [string, string][],
  history: [["12 Sep", "Ana changed the wording from “button” to “action”"], ["4 Mar", "Moved to Always, with decision record 7"], ["20 Jan", "Created by Leandro"]] as [string, string][],
  agent: `principle: p3.one-primary
level: must            # checked before anything ships
say: One primary action per view.
why: It marks the thing the person came to do.
view: a page, a dialog, or a step in a flow
fails:
  - more than one button.primary in a view
  - button.primary inside toolbar or menu
exception: a person may allow one, with a reason. you may not.
followed_by: [button, dialog, form, banner, empty-state, card]
decision: ddr-007`,
};

// ---------- Foundations ----------
export type Collection = { id: string; name: string; say: string; count: number; route?: string };
export const collections: Collection[] = [
  { id: "color", name: "Color", say: "Text, surfaces, actions and status, in light and dark", count: 120, route: "/foundations/color" },
  { id: "type", name: "Type", say: "Nine text styles. Titles change face with the theme", count: 9, route: "/foundations/type" },
  { id: "space", name: "Spacing", say: "A scale of 4, from 4 to 64", count: 8, route: "/foundations/spacing" },
  { id: "radius", name: "Radius", say: "Four corners and a pill, set by each theme", count: 5, route: "/foundations/radius" },
  { id: "elev", name: "Elevation", say: "Three levels of lift", count: 3, route: "/foundations/elevation" },
  { id: "size", name: "Size", say: "Controls at 32, 40 and 48, and touch at 44", count: 6, route: "/foundations/size" },
];

/** Semantic colors by category: plain name, token, what it is for. Swatches and "points to" come from the tokens. */
export const semantic: [string, [string, string, string][]][] = [
  ["Text", [["Primary text", "text.primary", "Titles and body"], ["Secondary text", "text.secondary", "Supporting lines"], ["Tertiary text", "text.tertiary", "Hints and placeholders"], ["Link", "text.link", "Links in running text"]]],
  ["Surface", [["Canvas", "surface.canvas", "The page"], ["Raised", "surface.raised", "Cards and panels"], ["Sunken", "surface.sunken", "Wells and inputs"], ["Overlay", "surface.overlay", "Menus and dialogs"]]],
  ["Border", [["Subtle border", "border.subtle", "Dividers inside a surface"], ["Default border", "border.default", "Inputs and cards"], ["Strong border", "border.strong", "Controls that must stand out"]]],
  ["Action", [["Primary action", "action.primary.background", "The one main action of a view"], ["Primary action, hover", "action.primary.hover", "Under the pointer"],
    ["Primary action, pressed", "action.primary.pressed", "While pressed"], ["Primary action label", "action.primary.foreground", "Text and icon on it"],
    ["Secondary action", "action.secondary.background", "Every other action"], ["Secondary action, hover", "action.secondary.hover", "Under the pointer"],
    ["Secondary action, pressed", "action.secondary.pressed", "While pressed"], ["Secondary action label", "action.secondary.foreground", "Text and icon on it"]]],
  ["Status", [["Neutral, background", "status.neutral.background", "Tags with no meaning"], ["Neutral, text", "status.neutral.foreground", "Text on it"],
    ["Accent, background", "status.accent.background", "Something waits on you"], ["Accent, text", "status.accent.foreground", "Text on it"],
    ["Info, background", "status.info.background", "Something to know"], ["Info, text", "status.info.foreground", "Text on it"],
    ["Success, background", "status.success.background", "It worked"], ["Success, text", "status.success.foreground", "Text on it"],
    ["Warning, background", "status.warning.background", "Needs a look"], ["Warning, text", "status.warning.foreground", "Text on it"],
    ["Danger, background", "status.danger.background", "Something failed"], ["Danger, text", "status.danger.foreground", "Text on it"]]],
  ["Focus and emphasis", [["Focus ring", "focus.ring", "Keyboard focus on any control"], ["Accent", "accent.default", "Brand graphics, never text"], ["Selected", "selected.background", "A chosen size, color or filter"], ["Selected, text", "selected.foreground", "Text on it"]]],
];
/** Dark values that are a tint, not a primitive, read the way designers say them. */
export const tints: Record<string, string> = {};
/** Roda's ramps. Plain names carry accents, code names do not. A theme's own ramp belongs to Roda and is tagged to that theme. */
export const primitiveFamilies: [string, string, string?][] = [["Areia", "areia"], ["Limão", "limao"], ["Brasa", "brasa", "Ginga Joga"], ["Carvão", "carvao", "Ginga Joga"],
  ["Jeans", "jeans", "Ginga Rua"], ["Linho", "linho", "Ginga Rua"], ["Sucesso", "sucesso"], ["Aviso", "aviso"], ["Erro", "erro"], ["Info", "info"]];
export const plainColor = (code: string) => { const [fam, stop] = code.replace(/^color\./, "").split("."); const f = primitiveFamilies.find(([, k]) => k === fam); return f ? `${f[0]} ${stop}` : code; };

/** The one token page with its guidelines written. Every other token shows the empty tab state. */
export const primaryAction = {
  path: "action.primary.background",
  usedBy: [["Button", "Fill of the Primary variant"], ["Dialog", "Fill of the confirm action"], ["Notice", "Fill of the icon chip"], ["Toast", "Background"]] as [string, string][],
  history: [["2 Jun", "Ginga Rua mapped it to blue.700"], ["20 Jan", "Created by Leandro"]] as [string, string][],
};

// ---------- Components ----------
export type Drawing = { c: string; s?: Record<string, number | string>; k?: Drawing[] };
export type Comp = { name: string; sub: string; d: Drawing[] };
export const componentGroups = comps.groups as { title: string; items: Comp[] }[];

// ---------- Integrations ----------
export const MCP_ADDRESS = "https://mcp.gloo.example/ginga/roda";
export const LLMS_TXT = "https://gloo.example/ginga/roda/llms.txt";
export const toolSteps: [string, string, string][] = [
  ["claude", "Claude", "Open Settings, then Connectors. Choose “Add custom connector”, paste the address and sign in to Gloo."],
  ["code", "Claude Code", `Run \`claude mcp add --transport http roda ${MCP_ADDRESS}\` and sign in when asked.`],
  ["cursor", "Cursor", "Open Settings, then MCP. Add a server, paste the address and sign in to Gloo."],
  ["lovable", "Lovable", "Open the project settings, then Integrations. Add an MCP server, paste the address and sign in to Gloo."],
  ["codex", "Codex", "Add the address as an MCP server in the Codex settings and sign in to Gloo."],
];
export type Conn = { mark: string; name: string; sub: string; mono?: boolean; status: string };
export const designAndCode: Conn[] = [
  { mark: "F", name: "Figma", sub: "The Roda library file, two-way", status: "Synced 2 hours ago" },
  { mark: "G", name: "GitHub, web", sub: "ginga/roda-web", mono: true, status: "Synced today, 09:12" },
  { mark: "G", name: "GitHub, iOS", sub: "ginga/roda-ios", mono: true, status: "Synced on Monday" },
];
export const yourTools: Conn[] = [
  { mark: "C", name: "Claude", sub: "Connected on 12 November", status: "Used today" },
  { mark: "C", name: "Claude Code", sub: "Connected on 20 November", status: "Used on Monday" },
];
export const whereAsk: Conn[] = [{ mark: "S", name: "Slack", sub: "#design-system and direct messages", status: "38 answers this week" }];
export const notConnected: [string, string][] = [
  ["Teams", "Gloo answers there, as in Slack"], ["GitLab", "A code source"], ["Storybook", "Shows live previews from your code"], ["GitHub, Android", "A code source for a new channel"],
];

// ---------- Team ----------
export type Role = "Owner" | "Maintainer" | "Contributor" | "Reader";
/** Agents have no role for now. */
export type Member = { name: string; role?: Role; looks: string; tools: string; you?: boolean; agent?: boolean; session?: boolean; route?: string; /** An agent added in this session: no connection yet, and the team that looks after it. */ pending?: boolean; team?: string };
export const people: Member[] = [
  { name: "Leandro Gravallos", role: "Owner", looks: "Principles, Color", tools: "Claude, Claude Code", you: true },
  { name: "Marta Reis", role: "Owner", looks: "The Figma library", tools: "Claude, Lovable" },
  { name: "Ana Lima", role: "Maintainer", looks: "Button, Menu, Dialog", tools: "Claude, Figma" },
  { name: "Rafa Lima", role: "Contributor", looks: "Checkout patterns", tools: "Claude Code, Codex" },
  { name: "Marco Dias", role: "Contributor", looks: "Ginga Joga theme", tools: "Cursor" },
  { name: "Dani Alves", role: "Reader", looks: "", tools: "Lovable" },
  { name: "Edu Pires", role: "Reader", looks: "", tools: "Claude" },
];
export const agents: Member[] = [
  { name: "Roda guide", looks: "Helps people use Roda where they work", tools: "Figma, Claude, Slack, Gloo", agent: true, route: "/team/agents/roda-guide" },
  { name: "Health keeper", looks: "Watches Roda health and proposes fixes", tools: "Gloo", agent: true },
  { name: "Checkout team agent", looks: "Builds checkout screens", tools: "Claude Code", agent: true, session: true },
  { name: "Docs agent", looks: "Keeps guidelines up to date", tools: "Claude", agent: true },
  { name: "Release agent", looks: "Writes release notes", tools: "Codex", agent: true },
];
export const roles: [Role, string][] = [
  ["Owner", "Approves anything and sets the rules"], ["Maintainer", "Approves changes to what they look after"], ["Contributor", "Proposes changes"], ["Reader", "Uses Roda and asks questions"],
];

// ---------- Themes and variations ----------
export const themeCards: { id: "default" | "joga" | "rua"; name: string; say: string; corner: string; missing?: number }[] = [
  { id: "default", name: "Ginga", say: "The general store, and the base for the other two", corner: "4" },
  { id: "joga", name: "Ginga Joga", say: "For sport: running, football and training", corner: "0" },
  { id: "rua", name: "Ginga Rua", say: "For street and casual wear", corner: "14", missing: 3 },
];
export const variations: [string, string, string][] = [
  ["light", "Light", "The default"], ["dark", "Dark", "For low light"], ["hc", "High contrast", "Stronger borders and text, in light and dark"], ["rg", "Red-green safe", "Status colors that do not rely on red and green"],
];
/** Compare themes: rows by collection. Color rows resolve from the tokens; the rest are named values. */
export type CmpRow = { name: string; path: string; values?: [string, string, string] };
export const compareGroups: { title: string; rows: CmpRow[] }[] = [
  { title: "Color", rows: [
    { name: "Primary action", path: "action.primary.background" }, { name: "Link", path: "text.link" },
    { name: "Accent, background", path: "status.accent.background" }, { name: "Accent, text", path: "status.accent.foreground" },
    { name: "Primary text", path: "text.primary" }, { name: "Canvas", path: "surface.canvas" }, { name: "Focus ring", path: "focus.ring" }] },
  { title: "Radius", rows: [
    { name: "Corner, controls", path: "radius.md", values: ["4 px", "0 px", "14 px"] },
    { name: "Corner, cards", path: "radius.lg", values: ["8 px", "0 px", "18 px"] }] },
  { title: "Type", rows: [
    { name: "Title typeface", path: "font.family.title", values: ["Archivo, 800", "Barlow Condensed, 800 italic, capitals", "Caprasimo, 400"] },
    { name: "Text typeface", path: "font.family.ui", values: ["DM Sans", "DM Sans", "DM Sans"] }] },
  { title: "Spacing", rows: [{ name: "Gap inside controls", path: "space.control.gap", values: ["space.2", "space.2", "space.2"] }] },
];
/** Theme tints read the way designers say them. */
export const themeTints: Record<string, string> = {};
