// Lists the English text in the source that Portuguese must cover: JSX text, text attributes, and string
// literals in data and pages that read as copy. Used by i18n.test.ts and to build the dictionaries.
import ts from "typescript";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export type Found = { file: string; text: string; kind: "jsx" | "jsxpart" | "attr" | "lit" | "tpl" };
const ATTR = new Set(["title", "placeholder", "aria-label", "alt", "label", "purpose", "meta", "summary", "why", "write", "note", "lead", "text", "sub", "line", "status", "mid", "about", "name", "ask"]);
/** Attributes that never hold copy; any other attribute with words in it is copy (rule, why, help, error...). */
const NOT_COPY = new Set(["className", "style", "id", "key", "href", "to", "route", "type", "role", "d", "viewBox", "src", "rel", "target", "autoComplete", "inputMode", "lang", "htmlFor", "variant", "size", "icon", "kind", "tone", "path", "value", "defaultValue", "pattern", "transform", "points", "fill", "stroke", "font", "family", "code"]);
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "i18n" || f === "tokens" ? [] : walk(p)) : /\.tsx?$/.test(f) && !/\.test\./.test(f) ? [p] : []; });
/** Copy has a letter and reads like words: a space, or a capitalised word. Code-like text is left out. */
export const looksLikeCopy = (s: string) => {
  const t = s.trim();
  if (t.length < 2 || !/[A-Za-z]/.test(t) || t.includes("\n")) return false;
  if (/^[\w@#.\-/:{}[\]=<>*$%]+$/.test(t) && !/^[A-Z][a-z]+$/.test(t) && !/^[A-Z][a-z]+[A-Z]?[a-z]*$/.test(t)) return false;
  if (/^(var\(|#|\.|\/|<|\(|:|https?:|rgba?\(|calc\(|translate|repeat\(|[a-z-]+:)/.test(t)) return false;
  if (/^[a-z][\w-]*( [a-z][\w-]*)*$/.test(t) && /-/.test(t)) return false; // class lists
  if (/^M[\d.]/.test(t) || /var\(--/.test(t)) return false; // SVG paths, CSS values
  return /\s/.test(t) || /^[A-Z]/.test(t);
};
const ENT: Record<string, string> = { ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", amp: "&", nbsp: "\u00a0", middot: "·", hellip: "…", times: "×", larr: "←", rarr: "→" };
const decode = (s: string) => s.replace(/&(\w+);/g, (m, k) => ENT[k] ?? m);
/** Search keywords and the YAML an agent gets ("keys", "what", "extra") are never shown as text on a page. */
const AGENT_PROPS = new Set(["keys", "what", "extra"]);
const agentOnly = (n: ts.Node, file: string) => {
  const p = ts.isArrayLiteralExpression(n.parent) ? n.parent.parent : n.parent;
  // A decision's "what" is its rule, shown on its page.
  return ts.isPropertyAssignment(p) && AGENT_PROPS.has(p.name.getText()) && !(p.name.getText() === "what" && file.includes("data/decisions"));
};
export function extract(root = "src"): Found[] {
  const out: Found[] = [];
  for (const file of walk(root)) {
    const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n: ts.Node) => {
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
      if (ts.isJsxText(n)) {
        const t = decode(n.text).replace(/\s+/g, " ").trim();
        // Text beside an expression ("Step {n} of 3") is joined at run time, so only the crawl can check it.
        const sibs = ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent) ? n.parent.children.filter((c) => !(ts.isJsxText(c) && !c.text.trim())) : [n];
        if (t && /[A-Za-z]/.test(t)) out.push({ file, text: t, kind: sibs.length === 1 ? "jsx" : "jsxpart" });
      }
      else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent;
        if (ts.isJsxAttribute(p)) { const a = p.name.getText(); if ((ATTR.has(a) || !NOT_COPY.has(a) && !/^(on|data-)/.test(a) && /\s/.test(n.text)) && looksLikeCopy(n.text)) out.push({ file, text: n.text, kind: "attr" }); }
        else if (!(ts.isElementAccessExpression(p) || ts.isPropertyAssignment(p) && p.name === n || ts.isLiteralTypeNode(p) || ts.isCaseClause(p) || agentOnly(n, file))) {
          // A piece with a space at either end is glued to another at run time, so only the crawl can check it.
          if (looksLikeCopy(n.text) && n.text === n.text.trim()) out.push({ file, text: n.text, kind: "lit" });
        }
      } else if (ts.isTemplateExpression(n)) {
        let k = n.head.text; n.templateSpans.forEach((s, i) => { k += `{${i}}` + s.literal.text; });
        if (looksLikeCopy(k.replace(/\{\d\}/g, "x"))) out.push({ file, text: k, kind: "tpl" });
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  return out;
}
if (process.argv[1]?.endsWith("i18n-extract.ts")) {
  const f = extract();
  const by = new Map<string, Set<string>>();
  for (const x of f) { const s = by.get(x.file) ?? new Set(); s.add(`${x.kind}\t${x.text}`); by.set(x.file, s); }
  const uniq = new Set(f.map((x) => x.text));
  console.log(JSON.stringify({ total: f.length, unique: uniq.size, files: [...by].map(([k, v]) => [k, v.size]) }));
}
