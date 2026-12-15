// Code and Relationships for a color token page, generated from the token source so they never disagree with it.
import { hex, pointsTo, type Mode } from "../lib/tokens.ts";
import { primaryAction } from "../data/system.ts";
import { tokenUsers, type ChannelCode, type Rel, type RelNode, type TokenChannel } from "../data/decisions.ts";

const THEMES: [string, string][] = [["default", "Ginga"], ["joga", "Ginga Joga"], ["rua", "Ginga Rua"]];
const MODES: Mode[] = ["light", "dark"];
const val = (path: string, mode: Mode, theme: string) => pointsTo("color." + path, mode, theme);
const camel = (p: string) => p.split(".").map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("");
const dashed = (v: string) => (v.startsWith("#") ? v : "var(--" + v.replace(/\./g, "-") + ")");
const RELEASE = "Written by Gloo in release 5.2.0";

/** Which themes change a color token, in one line for the relationship card. */
export function themeLine(path?: string): string {
  if (!path) return "Same in every theme";
  const changed = THEMES.slice(1).filter(([t]) => MODES.some((m) => val(path, m, t) !== val(path, m, "default"))).map(([, n]) => n);
  return changed.length ? `Changed by ${changed.join(" and ")}` : "Same in every theme";
}

/** "Name in code" lives here: the lines Gloo writes per platform. Nobody edits them by hand. */
export function tokenCode(path: string, say: string): Record<TokenChannel, ChannelCode> {
  const v = "--color-" + path.replace(/\./g, "-"), c = camel(path), fig = path.replace(/\./g, "/");
  const d = (m: Mode, t = "default") => val(path, m, t);
  const others = THEMES.slice(1).filter(([t]) => MODES.some((m) => d(m, t) !== d(m)));
  const css = `:root {\n  ${v}: ${dashed(d("light"))};\n}\n[data-variation="dark"] {\n  ${v}: ${dashed(d("dark"))};\n}` +
    others.map(([t]) => `\n[data-theme="${t}"] {\n  ${v}: ${dashed(d("light", t))};\n}\n[data-theme="${t}"][data-variation="dark"] {\n  ${v}: ${dashed(d("dark", t))};\n}`).join("");
  const kt = (x: string) => (x.startsWith("#") ? `Color(0x${x.slice(1, 7).toUpperCase()})` : x.split(".").map((w) => w[0].toUpperCase() + w.slice(1)).join(""));
  return {
    web: { use: `color: var(${v});`, synced: RELEASE, section: "Generated", files: [{ name: "tokens.css", path: "packages/roda-web/dist/tokens.css", code: css }] },
    ios: { use: `Text("Order summary").foregroundStyle(RodaColor.${c})`, synced: RELEASE, section: "Generated", files: [{ name: "RodaColor.swift", path: "Sources/Roda/Tokens/RodaColor.swift",
      code: `public enum RodaColor {\n  /// ${say}\n  public static let ${c} = Color("${c}", bundle: .module)\n}` }] },
    android: { use: `Text("Order summary", color = RodaTheme.colors.${c})`, synced: RELEASE, section: "Generated", files: [{ name: "RodaColors.kt", path: "roda-android/tokens/RodaColors.kt",
      code: `data class RodaColors(\n  // ${say}\n  val ${c}: Color,\n)\n\nval LightColors = RodaColors(${c} = ${kt(d("light"))})\nval DarkColors = RodaColors(${c} = ${kt(d("dark"))})` }] },
    figma: { use: fig, synced: RELEASE, section: "Variable", link: "Figma", files: [{ name: fig, path: "Roda library, collection Color",
      code: `${fig}\n  Light: ${d("light").replace(/\./g, "/")}\n  Dark: ${d("dark").replace(/\./g, "/")}${others.map(([t, n]) => `\n  ${n}: ${d("light", t).replace(/\./g, "/")} and ${d("dark", t).replace(/\./g, "/")}`).join("")}` }] },
    src: { use: `{color.${path}}`, synced: RELEASE, section: "Source", files: [{ name: "color.semantic.json", path: "tokens/color.semantic.json",
      code: `{\n  "color.${path}": {\n    "$type": "color",\n    "$value": "{color.${d("light")}}",\n    "$description": "${say}",\n    "$extensions": { "roda.variation": { "dark": "{color.${d("dark")}}" } }\n  }\n}` }] },
  };
}

type User = [string, string, string, number, string?];
/** Primary text is drawn in the handoff with every place that uses it. Other tokens keep a short demo list. */
const TEXT_PRIMARY: { comps: User[]; pats: User[] } = {
  comps: [["Table", "Its cells", "Web, iOS, Android", 9], ["List", "The item title", "Web, iOS", 7], ["Input", "The typed text", "Web, iOS, Android, Slack", 6],
    ["Dialog", "Its title and body", "Web, iOS, Android", 5], ["Card", "Its title", "Web, iOS", 5], ["Menu", "Its items", "Web, iOS, Android, Slack", 4],
    ["Select", "The chosen option", "Web, iOS, Android", 4], ["Button", "The label of the Secondary variant", "Web, iOS", 3, "/components/button"],
    ["Tabs", "The selected tab", "Web, iOS, Android, Slack", 3], ["Textarea", "The typed text", "Web, iOS, Android", 2], ["Accordion", "Its title", "Web, iOS", 2],
    ["Notice", "Its message", "Web, iOS, Android, Slack", 2], ["Checkbox", "Its label", "Web, iOS, Android", 2], ["Radio", "Its label", "Web, iOS", 2],
    ["Switch", "Its label", "Web, iOS, Android, Slack", 2], ["Toast", "Its message", "Web, iOS, Android", 1], ["Tooltip", "Its text", "Web, iOS", 1],
    ["Badge", "Its text", "Web, iOS, Android, Slack", 1], ["Tag", "Its text", "Web, iOS, Android", 1], ["Avatar", "The initials", "Web, iOS", 1],
    ["Breadcrumb", "The current page", "Web, iOS, Android, Slack", 1], ["Pagination", "The current page", "Web, iOS, Android", 1], ["Empty state", "Its title", "Web, iOS", 1],
    ["Chip", "Its label", "Web, iOS, Android, Slack", 1]],
  pats: [["Bag", "The totals and the item names", "Web, iOS, Android", 3], ["Payment", "The field labels", "Web, iOS", 2], ["Buy box", "The name and the price", "Web, iOS, Android", 2],
    ["Address form", "The field labels", "Web, iOS", 2], ["Order confirmation", "The headline", "Web, iOS, Android", 1], ["Product list with filters", "The product names", "Web, iOS", 1]],
};

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
function user(name: string, kind: "comp" | "pat", [n, where, chans, times, route]: User): RelNode {
  return { name: n, kind, line: where, times, route, variants: where, more: chans, says: `${n} uses ${name} for ${lower(where)}.`,
    rows: [["Where", where], ["Channels", chans], ["Times", String(times)]] };
}
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);

/** One level: the primitives it points to on the left, where it is used on the right. Themes live in the card, never on the graph. */
export function tokenRel(path: string, name: string): Rel {
  const prims = new Map<string, { modes: Set<Mode>; themes: Set<string>; value: string }>();
  for (const [t] of THEMES) for (const m of MODES) {
    const v = val(path, m, t), e = prims.get(v) ?? { modes: new Set(), themes: new Set(), value: hex("color." + path, m, t) };
    e.modes.add(m); e.themes.add(t); prims.set(v, e);
  }
  const left: RelNode[] = [...prims].map(([v, e]) => {
    const variation = e.modes.size === 2 ? "Light and dark" : e.modes.has("light") ? "Light" : "Dark";
    const themes = e.themes.size === 3 ? "Same in every theme" : `${list(THEMES.filter(([t]) => e.themes.has(t)).map(([, n]) => n))} only`;
    const where = `In the ${variation.toLowerCase()} variation${e.modes.size === 2 ? "s" : ""}, ${e.themes.size === 3 ? "in every theme" : `in ${list(THEMES.filter(([t]) => e.themes.has(t)).map(([, n]) => n))}`}`;
    return { name: v, kind: "prim", line: where, variants: variation, more: themes, route: "/foundations/color", says: `${name} points to ${v} ${lower(where)}.`,
      rows: [["Variation", variation], ["Themes", themes], ["Value", e.value]] };
  });
  let usedBy: Rel["usedBy"];
  if (path === "text.primary") usedBy = [{ title: "Components", kind: "comp", nodes: TEXT_PRIMARY.comps.map((u) => user(name, "comp", u)) },
    { title: "Patterns", kind: "pat", nodes: TEXT_PRIMARY.pats.map((u) => user(name, "pat", u)) }];
  else {
    const users = path === primaryAction.path ? primaryAction.usedBy : tokenUsers[path.split(".")[0]] ?? [];
    usedBy = users.length ? [{ title: "Components", kind: "comp", nodes: users.map(([c, why]) => user(name, "comp", [c, why, "Web, iOS, Android", 1, c === "Button" ? "/components/button" : undefined])) }] : [];
  }
  const decisions = path === "focus.ring" ? ["focus-blue", "semantic-primitives"] : ["limao-fills", "semantic-primitives"];
  const principles: [string, string, string][] = [path.startsWith("text") ? ["Everyone can use it", "Why its contrast is checked in every theme", "/principles"] : ["Tokens, never raw values", `Why components use ${name}, never its value`, "/principles"]];
  if (path.startsWith("action.primary")) principles.push(["One primary action per view", "Why it fills one action per view", "/principles/one-primary"]);
  if (path === "focus.ring") principles.push(["Focus is always visible", "Why it is the same blue in every theme", "/principles"]);
  return { uses: [{ title: "Primitives", kind: "prim", nodes: left }], usedBy, principles, decisions, titles: ["Points to", `Uses ${name}`] };
}
