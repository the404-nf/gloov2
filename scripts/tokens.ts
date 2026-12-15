// Emits CSS custom properties from the DTCG token files.
// Light values come from $value, dark values from $extensions.gloo.dark. No raw values reach components:
// they only read these variables.
type Json = Record<string, any>;
export type Flat = { path: string; type?: string; value: any; dark?: any; usage?: string[]; description?: string };

const isToken = (n: unknown): n is Json => !!n && typeof n === "object" && "$value" in (n as Json);

export function flatten(tree: Json, prefix = "", inherited?: string): Flat[] {
  const out: Flat[] = [];
  const type = tree.$type ?? inherited;
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (isToken(v)) {
      const g = v.$extensions?.gloo ?? {};
      out.push({ path, type: v.$type ?? type, value: v.$value, dark: g.dark, usage: g.usage, description: v.$description });
    } else if (v && typeof v === "object") out.push(...flatten(v, path, type));
  }
  return out;
}

export const varName = (path: string) => "--" + path.replace(/\./g, "-");

function literal(v: any): string {
  if (v && typeof v === "object" && "value" in v && "unit" in v) return `${v.value}${v.unit}`;
  return String(v);
}

/** A value: a {ref} becomes var(--ref), anything else a literal. */
export function cssValue(v: any, known: Set<string>): string {
  if (typeof v === "string" && /^\{[^}]+\}$/.test(v)) {
    const ref = v.slice(1, -1);
    if (!known.has(ref)) throw new Error(`Unknown token reference ${v}`);
    return `var(${varName(ref)})`;
  }
  return literal(v);
}

function decls(t: Flat, value: any, known: Set<string>): string[] {
  if (t.type === "typography") {
    const name = varName(t.path);
    const v = value as Json;
    return [
      `${name}-family: ${cssValue(v.fontFamily, known)};`,
      `${name}-weight: ${literal(v.fontWeight)};`,
      `${name}-size: ${literal(v.fontSize)};`,
      `${name}-line: ${literal(v.lineHeight)};`,
      `${name}-tracking: ${literal(v.letterSpacing)};`,
    ];
  }
  return [`${varName(t.path)}: ${cssValue(value, known)};`];
}

export function emitCss(files: Json[]): string {
  const all = files.flatMap((f) => flatten(f));
  const known = new Set(all.map((t) => t.path));
  const light = all.flatMap((t) => decls(t, t.value, known));
  const dark = all.filter((t) => t.dark !== undefined).flatMap((t) => decls(t, t.dark, known));
  const block = (sel: string, lines: string[]) => `${sel} {\n  ${lines.join("\n  ")}\n}\n`;
  return [
    "/* Generated from tokens/*.json by scripts/build-tokens.ts. Do not edit. */\n",
    block(":root, [data-mode=light]", ["color-scheme: light;", ...light]),
    block("[data-mode=dark]", ["color-scheme: dark;", ...dark]),
  ].join("\n");
}

/** Themes and variations: remap semantic tokens per mode. Every target must be an existing token
 *  (a theme can only use what the mother system has). */
export function emitThemes(themes: Json, known: Set<string>, flat: Flat[] = []): string {
  const out: string[] = [];
  // A custom property is resolved where it is declared, so a type style whose family a theme remaps is declared again inside the theme.
  const typeFamilies = flat.filter((t) => t.type === "typography").map((t) => [varName(t.path) + "-family", String(t.value.fontFamily).slice(1, -1)] as const);
  const emit = (attr: string, id: string, map: Json) => {
    for (const mode of ["light", "dark"]) {
      const lines = Object.entries(map).map(([path, v]: [string, any]) => {
        if (!known.has(path)) throw new Error(`Theme ${id} maps unknown token ${path}`);
        return `${varName(path)}: ${cssValue(v[mode], known)};`;
      });
      for (const [name, fam] of typeFamilies) if (map[fam]) lines.push(`${name}: ${cssValue(map[fam][mode], known)};`);
      if (lines.length) out.push(`[${attr}=${id}][data-mode=${mode}] {\n  ${lines.join("\n  ")}\n}\n`);
    }
  };
  for (const [id, t] of Object.entries(themes.themes ?? {})) emit("data-ds-theme", id, (t as Json).map);
  for (const [id, t] of Object.entries(themes.variations ?? {})) emit("data-variation", id, (t as Json).map);
  return out.join("\n");
}
