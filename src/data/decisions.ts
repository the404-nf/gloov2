// Demo content for Decisions, and for the Code and Relationships tabs of the Button and token pages.
// Names stay consistent with the coded story: Ana Lima, Leandro Gravallos, Roda 5.x, Button used in 14 places.

export type Kind = "components" | "tokens" | "principles" | "themes";
export type Decision = {
  id: string; title: string; date: string; by: string; with?: string;
  /** What it is about: shown names, and the lowercase names search and "about" filters match. */
  about: string[]; kinds: Kind[];
  what: string; why: string; considered?: [string, string][];
  changed?: [string, string, string?][];
  from?: [string, string, string, string?][];
  replacedBy?: string; asks?: [string, string];
};

export const decisions: Decision[] = [
  { id: "no-danger", title: "The Roda Button has no danger variant", date: "2026-12-02", by: "Ana Lima", about: ["Button"], kinds: ["components"],
    what: "Button has primary, secondary and ghost. Deleting something goes through a Dialog that names what is deleted.",
    why: "A red button on every screen made deleting look routine. The Dialog makes the person read what goes away.",
    considered: [["Keep a danger variant", "It was used for things that were not dangerous"]],
    changed: [["Button", "Component", "/components/button"]],
    from: [["Proposal", "Remove the danger variant", "1 Dec"]],
    asks: ["Add a Destructive Button", "/proposals/p-142"] },
  { id: "focus-blue", title: "The focus ring is Info blue in every theme", date: "2026-11-18", by: "Leandro Gravallos", about: ["Focus ring"], kinds: ["tokens", "themes"],
    what: "Focus ring points to info.500 in light and info.300 in dark, in Ginga, Ginga Joga and Ginga Rua.",
    why: "People who use a keyboard learn one color for where they are. A theme color would hide it on that theme's own buttons.",
    considered: [["Follow each theme's accent", "On Ginga Joga the ring disappears against orange buttons"]],
    changed: [["Focus ring", "Token", "/foundations/color/focus.ring"], ["Button", "Component", "/components/button"]],
    from: [["Released in", "Button 2.3.0", "18 Nov"]] },
  { id: "icon-name", title: "Icon-only buttons need a name", date: "2026-11-14", by: "Ana Lima", about: ["Button", "Icon button"], kinds: ["components", "principles"],
    what: "A button with an icon and no text carries a name that a screen reader announces.",
    why: "A screen reader has nothing else to read. It follows from Everyone can use it.",
    changed: [["Button", "Component", "/components/button"]],
    from: [["Proposal", "Icon-only buttons need a name", "12 Nov"]] },
  { id: "variations", title: "Light and dark are variations, not themes", date: "2026-11-09", by: "Leandro Gravallos", about: ["Themes and variations"], kinds: ["themes"],
    what: "A theme is a brand. Light, dark and high contrast are variations that every theme has.",
    why: "Brands multiply by modes otherwise, and each pair would need its own approval.",
    considered: [["Dark as its own theme", "Every brand would need a second theme to maintain"]] },
  { id: "corner-theme", title: "Controls take their corner from the theme", date: "2026-11-02", by: "Ana Lima", with: "Leandro Gravallos", about: ["Button", "Input", "Select"], kinds: ["tokens", "components"],
    what: "Buttons, inputs and selects use radius.md, which each theme sets: 4 pixels in Ginga, 0 in Ginga Joga and 14 in Ginga Rua. Cards use radius.lg.",
    why: "The corner is the quickest way a brand shows itself, and one token keeps every control in a theme alike.",
    considered: [["One corner for every theme", "Ginga Joga and Ginga Rua would look like Ginga"], ["A corner per component", "Buttons and inputs side by side would stop matching"]],
    changed: [["Corner, medium", "Token, set by each theme"], ["Button", "Component", "/components/button"], ["Input", "Component"], ["Select", "Component"]],
    from: [["Proposal", "Corner radius per theme, from Figma", "30 Oct"], ["Replaces", "Controls use a 6 pixel corner", "6 Oct", "/decisions/corner-6"], ["Released in", "Roda 5.2.0", "4 Nov"]] },
  { id: "limao-fills", title: "Text uses the text colors, and Limão is for fills", date: "2026-10-27", by: "Leandro Gravallos", about: ["Color"], kinds: ["tokens", "principles"],
    what: "Text uses the text tokens. Limão is for fills, badges and graphics, never for text.",
    why: "Limão text cannot be read on a light surface, and keeping it for fills keeps it meaning something.",
    changed: [["Color", "Foundation", "/foundations/color"]] },
  { id: "semantic-primitives", title: "Semantic tokens point to primitives, and themes only pick from those primitives", date: "2026-10-20", by: "Leandro Gravallos", about: ["Foundations", "Themes"], kinds: ["tokens", "themes"],
    what: "Components use semantic tokens. A semantic token points to a primitive, and a theme only changes which primitive.",
    why: "It keeps every theme and dark mode working, and a new theme cannot invent colors nobody checked.",
    considered: [["Themes bring raw values", "Nobody could check contrast before release"]] },
  { id: "one-primary", title: "A view has one primary action", date: "2026-10-13", by: "Ana Lima", about: ["Principles"], kinds: ["principles", "components"],
    what: "Every view has at most one primary action. Everything else steps back.",
    why: "Checkout tested two filled buttons and people hesitated longer.",
    considered: [["Two primaries on long forms", "People stopped to compare them"]],
    changed: [["One primary action per view", "Principle", "/principles/one-primary"]] },
  { id: "corner-6", title: "Controls use a 6 pixel corner", date: "2026-10-06", by: "Ana Lima", about: ["Button", "Input", "Select"], kinds: ["tokens", "components"],
    what: "Buttons, inputs and selects use a 6 pixel corner.", why: "It matched the old web library.", replacedBy: "corner-theme" },
];

export const findDecision = (id: string, extra: Decision[] = []) => [...extra, ...decisions].find((d) => d.id === id);

/** The things a decision can be about, picked rather than typed. */
export const subjects: [string, string][] = [
  ["Button", "Component"], ["Icon button", "Component"], ["Input", "Component"], ["Select", "Component"], ["Tooltip", "Component"], ["Help text", "Component"],
  ["Dialog", "Component"], ["Card", "Component"], ["Primary action", "Token"], ["Focus ring", "Token"], ["Corner, medium", "Token"], ["Color", "Foundation"],
  ["Everyone can use it", "Principle"], ["One primary action per view", "Principle"], ["Tokens, never raw values", "Principle"],
];
export const sources: [string, string][] = [["Proposal", "Deprecate Tooltip, from Health"], ["Conversation", "#roda-design on Slack, 14 messages"], ["Proposal", "Stronger hover"]];

/** What Gloo drafts, from an approved proposal or from a conversation. The Slack side arrives already summarized. */
export const draft = {
  title: "Tooltip is deprecated, and help text takes its place",
  why: "No screen has used Tooltip in 90 days. Help text under a field does the same job and also works on touch, where nothing can be hovered.",
  details: "Tooltip stays available until Roda 6.0 and shows as deprecated. Agents stop proposing it today.",
  considered: [["Keep it, just in case", "It still has to be kept in sync on four channels"], ["Hide it without deprecating", "Agents would still find it and use it"]] as [string, string][],
  about: [["Tooltip", "Component"], ["Help text", "Component"]] as [string, string][],
};

// ---------- Relationships ----------
export type RelKind = "comp" | "tok" | "pat" | "prim" | "prod";
export type RelNode = { name: string; kind: RelKind; says: string; line: string; times?: number; route?: string; variants: string; more: string; rows?: [string, string][] };
export type RelGroup = { title: string; kind: RelKind; nodes: RelNode[] };
export type Rel = { uses: RelGroup[]; usedBy: RelGroup[]; principles: [string, string, string][]; decisions: string[]; titles?: [string, string] };

const C = "/foundations/color/";
const usedByButton = (name: string, line: string, variants: string, channels: string, times = 1, kind: RelKind = "comp"): RelNode =>
  ({ name, kind, line, times, variants, more: channels, says: `${name} uses Button for ${line[0].toLowerCase() + line.slice(1)}${times > 1 ? `, ${times} times` : ""}.` });
const buttonUses = (name: string, kind: RelKind, line: string, variants: string, route?: string): RelNode =>
  ({ name, kind, line, route, variants, more: kind === "tok" ? "" : "Web, iOS, Android", says: `Button uses ${name} for ${line[0].toLowerCase() + line.slice(1)}.` });

export const buttonRel: Rel = {
  uses: [
    { title: "Components", kind: "comp", nodes: [buttonUses("Icon", "comp", "The icon beside the label", "Any, when an icon is set"), buttonUses("Spinner", "comp", "The wait while loading", "Any, while loading")] },
    { title: "Tokens", kind: "tok", nodes: [
      buttonUses("Primary action", "tok", "The fill of the Primary variant", "Primary", C + "action.primary.background"),
      buttonUses("Primary action label", "tok", "The text on that fill", "Primary", C + "action.primary.foreground"),
      buttonUses("Secondary action", "tok", "The fill of the Secondary variant", "Secondary", C + "action.secondary.background"),
      buttonUses("Corner, medium", "tok", "Its corner, set by the theme", "All"), buttonUses("Space 3", "tok", "The space on each side of the label", "All"),
      buttonUses("Space 1.5", "tok", "The gap between icon and label", "All"), buttonUses("Control height", "tok", "Its height at each size", "All"),
      buttonUses("Label", "tok", "The text style of the label", "All"), buttonUses("Focus ring", "tok", "The outline on keyboard focus", "All", C + "focus.ring")] },
  ],
  usedBy: [
    { title: "Components", kind: "comp", nodes: [
      usedByButton("Dialog", "Its confirm and cancel actions", "Primary, Secondary", "Web, iOS, Android", 2), usedByButton("Toolbar", "Its tools", "Ghost", "Web", 3),
      usedByButton("Empty state", "The one action to get started", "Primary", "Web, iOS"), usedByButton("Card", "The actions at the bottom", "Secondary", "Web, iOS"),
      usedByButton("Form", "Submit", "Primary", "Web, iOS, Android"), usedByButton("Notice", "Its action, never primary", "Secondary", "Web, iOS"),
      usedByButton("Menu", "Opening it", "Secondary, Ghost", "Web"), usedByButton("Pagination", "Previous and next", "Ghost, icon only", "Web", 2),
      usedByButton("Table actions", "Actions on a row", "Ghost", "Web", 2), usedByButton("Toast", "Undo", "Ghost", "Web, iOS, Android")] },
    { title: "Patterns", kind: "pat", nodes: [
      usedByButton("Payment step", "Pay now", "Primary", "Web, iOS, Slack", 1, "pat"), usedByButton("Review order", "Confirming the order and editing the cart", "Primary, Secondary", "Web, iOS", 2, "pat"),
      usedByButton("Address form", "Saving the address", "Primary", "Web, iOS", 1, "pat"), usedByButton("Order confirmed", "Going back to the store", "Secondary", "Web, iOS", 1, "pat")] },
  ],
  principles: [["Everyone can use it", "Why an icon-only button needs a name", "/principles"], ["One primary action per view", "Why only one Button is Primary", "/principles/one-primary"]],
  decisions: ["no-danger", "icon-name", "corner-theme"],
};

/** Where a color token is used, by its group. Demo content, one level only. */
export const tokenUsers: Record<string, [string, string][]> = {
  text: [["Every component", "Its text"], ["Input", "Typed text"], ["Card", "Title and body"]],
  surface: [["Card", "Its background"], ["Dialog", "Its panel"], ["Menu", "Its list"]],
  border: [["Input", "Its outline"], ["Card", "Its edge"], ["Select", "Its outline"]],
  action: [["Button", "Its fill or label"], ["Dialog", "Its confirm action"]],
  status: [["Badge", "Its fill or text"], ["Notice", "Its tone"], ["Toast", "Its tone"]],
  focus: [["Button", "Keyboard focus"], ["Input", "Keyboard focus"], ["Select", "Keyboard focus"], ["Checkbox", "Keyboard focus"]],
  accent: [["Logo", "The mark"], ["Empty state", "The illustration"]],
  selection: [["Table", "A selected row"], ["Menu", "The current item"]],
};

// ---------- Code ----------
export type Channel = "web" | "ios" | "android" | "slack" | "agents";
export const channels: [Channel, string][] = [["web", "Web"], ["ios", "iOS"], ["android", "Android"], ["slack", "Slack"], ["agents", "Agents"]];
/** A token is generated, not written: its channels are the platforms Gloo writes it to. */
export type TokenChannel = "web" | "ios" | "android" | "figma" | "src";
export const tokenChannels: [TokenChannel, string][] = [["web", "Web"], ["ios", "iOS"], ["android", "Android"], ["figma", "Figma"], ["src", "Token file"]];
export type CodeFile = { name: string; path: string; code: string };
/** section: the heading over the files ("Source", "Generated"). link: where the file opens. */
export type ChannelCode = { use: string; synced: string; files: CodeFile[]; behind?: string; section?: string; link?: string } | null;

export const buttonCode: Record<Channel, ChannelCode> = {
  web: { use: `import { Button } from '@ginga/roda-web'

<Button variant="primary" onClick={pay}>Pay now</Button>`, synced: "Synced from GitHub 2 hours ago", files: [
    { name: "Button.tsx", path: "packages/roda-web/src/Button/Button.tsx", code: `import { forwardRef } from 'react'
import './Button.css'

type Props = {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  icon?: IconName
  /** Needed when the button has an icon and no text. */
  label?: string
  loading?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = 'secondary', size = 'md', icon, label, loading, children, ...rest }, ref) => (
    <button
      ref={ref}
      className={\`roda-button roda-button--\${variant} roda-button--\${size}\`}
      aria-label={children ? undefined : label}
      aria-busy={loading}
      {...rest}
    >
      {loading ? <Spinner /> : icon && <Icon name={icon} />}
      {children}
    </button>
  )
)` },
    { name: "Button.css", path: "packages/roda-web/src/Button/Button.css", code: `.roda-button {
  height: var(--control-md);
  padding: 0 var(--space-3);
  gap: var(--space-1-5);
  border-radius: var(--radius-md);
  font: var(--type-label);
}
.roda-button--primary {
  background: var(--color-action-primary-background);
  color: var(--color-action-primary-foreground);
}
/* The ring is the same Info blue in every theme. */
.roda-button:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}` }] },
  ios: { use: `import Roda

RodaButton("Pay now", variant: .primary) { pay() }`, synced: "Synced from GitHub yesterday", behind: "One approved change is not in this code yet: the focus ring in Info blue.", files: [
    { name: "RodaButton.swift", path: "Sources/Roda/Components/RodaButton.swift", code: `public struct RodaButton: View {
  let title: String
  var variant: Variant = .secondary
  let action: () -> Void

  public var body: some View {
    Button(title, action: action)
      .frame(height: RodaSize.controlMd)
      .padding(.horizontal, RodaSpace.s3)
      .background(variant.background)
      .foregroundStyle(variant.foreground)
      .clipShape(RoundedRectangle(cornerRadius: RodaRadius.md))
      // Focus ring still follows the theme accent, as in 2.2.0
      .focusEffect(variant.accent)
  }
}` }] },
  android: null,
  slack: { use: `{ "type": "button", "style": "primary",
  "text": { "type": "plain_text", "text": "Pay now" },
  "action_id": "pay" }`, synced: "Synced from GitHub 2 hours ago", files: [
    { name: "button.yaml", path: "channels/slack/button.yaml", code: `# Button, Slack channel
maps:
  variant.primary:   { style: "primary" }
  variant.secondary: { }
  variant.ghost:     { }          # Slack has no ghost button
limits:
  label: "75 characters"
  icon: "not supported, the label carries the meaning"` }] },
  agents: { use: `{ "component": "Button",
  "props": { "variant": "primary", "label": "Pay now" },
  "action": "pay" }`, synced: "Synced from GitHub 2 hours ago", files: [
    { name: "button.yaml", path: "channels/agents/button.yaml", code: `component: Button
props:
  variant: [primary, secondary, ghost]   # default secondary
  size: [xs, sm, md, lg]                 # default md
  label: string                          # always needed
  icon: IconName
must:
  - "one primary per view"
  - "an icon-only button has a label"` }] },
};
