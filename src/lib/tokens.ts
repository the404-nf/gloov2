// The token set, readable from the app: resolve a token to its value per mode and theme, label it,
// and filter it by usage context. Same source files as the CSS, so the two never disagree.
import flat from "../tokens/tokens.json" with { type: "json" };
import themesFile from "../tokens/themes.json" with { type: "json" };

export type Mode = "light" | "dark";
export type Tok = { path: string; type?: string; value: unknown; dark?: unknown; usage?: string[]; description?: string };
type Themes = { themes: Record<string, { name: string; map: Record<string, Record<Mode, string>> }>; variations: Record<string, { map: Record<string, Record<Mode, string>> }> };

export const tokens = flat as Tok[];
const byPath = new Map(tokens.map((t) => [t.path, t]));
const themes = themesFile as unknown as Themes;

export const has = (path: string) => byPath.has(path);
export const token = (path: string) => byPath.get(path);
export const cssVar = (path: string) => `var(--${path.replace(/\./g, "-")})`;
/** space.0-5 reads as space.0.5, the way designers say it. */
export const label = (path: string) => path.replace(/(\d)-(\d)/g, "$1.$2");
/** Short names inside Button's own world: color.action.primary.background -> action.primary.bg */
export const short = (path: string) => label(path).replace(/^color\./, "").replace(/\.background$/, ".bg").replace(/\.foreground$/, ".fg");

const ref = (v: unknown) => (typeof v === "string" && /^\{.+\}$/.test(v) ? v.slice(1, -1) : null);

/** Final value (hex, or a {value,unit} dimension) of a token in a mode and theme. */
export function resolve(path: string, mode: Mode = "light", theme = "default", depth = 0): unknown {
  if (depth > 10) throw new Error(`Token cycle at ${path}`);
  const mapped = themes.themes[theme]?.map[path]?.[mode];
  const t = byPath.get(path);
  if (!t && !mapped) throw new Error(`Unknown token ${path}`);
  const v = mapped ?? (mode === "dark" && t!.dark !== undefined ? t!.dark : t!.value);
  const r = ref(v);
  return r ? resolve(r, mode, theme, depth + 1) : v;
}
/** What a semantic token points to, one step down, per mode and theme: "gray.50". A literal stays a literal. */
export function pointsTo(path: string, mode: Mode = "light", theme = "default"): string {
  const t = byPath.get(path);
  const v = themes.themes[theme]?.map[path]?.[mode] ?? (mode === "dark" && t?.dark !== undefined ? t.dark : t?.value);
  const r = ref(v);
  return r ? r.replace(/^color\./, "") : String(v);
}
export const hex = (path: string, mode: Mode = "light", theme = "default") => String(resolve(path, mode, theme));
export const px = (path: string) => { const v = resolve(path) as { value: number }; return typeof v === "object" && v ? v.value : Number(v); };

/** Tokens declared for one of these usage contexts, in a group, sorted by size for dimensions. */
export function forUsage(prefix: string, usages: string[]): Tok[] {
  const list = tokens.filter((t) => t.path.startsWith(prefix) && t.usage?.some((u) => usages.includes(u)));
  return list[0]?.type === "dimension" ? list.sort((a, b) => px(a.path) - px(b.path)) : list;
}

export const usageLabel: Record<string, string> = {
  "icon-gap": "gaps between an icon and a label", "control-inset": "inset inside controls", "between-components": "spacing between components",
  "between-groups": "spacing between groups", "between-sections": "spacing between sections", "page-layout": "page layout only", "layout-chrome": "Gloo's own layout chrome",
  "container-corner": "cards and popovers", "overlay-corner": "dialogs and drawers", pill: "tags, chips and avatars", text: "text", caption: "captions only",
  surface: "surfaces", divider: "dividers", "control-edge": "control edges", "field-edge": "field edges", focus: "the focus ring only", graphics: "graphics only",
  "canvas-chrome": "Canvas selection only", "status-fill": "status fills", "status-text": "status text", "control-fill": "control fills", "control-text": "text on controls", reset: "resets", "gloo-ui": "Gloo's own interface, not Roda",
};
/** Why a token is not offered here, in words. */
export const whyHidden = (t: Tok) => t.description ?? (t.usage?.length ? t.usage.map((u) => usageLabel[u] ?? u).join(", ") : "another purpose");

// WCAG contrast
const lum = (h: string) => {
  const c = h.replace("#", "").slice(0, 6);
  return [0, 2, 4].map((i) => { const v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
};
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const themeIds = Object.keys(themes.themes);
export const themeName = (id: string) => themes.themes[id]?.name ?? id;
