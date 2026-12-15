import { getLang } from "./lang.ts";
import { pt } from "./pt/index.ts";
import { keep } from "./pt/keep.ts";

/** Translation by English source text. A string in Portuguese mode is, in order:
 *  1. an exact entry, 2. a pattern entry ("{n} steps" with placeholders, whose captured pieces are translated too;
 *     {n...} matches a number, {q...} is what a person typed and stays as typed),
 *  3. kept as it is (names, components, code: the keep list or code-like text), or 4. missing.
 *  A missing string is never silent: it is logged with "[pt] missing" and collected, and the checks fail on it. */

type Pat = { re: RegExp; names: string[]; out: string; weight: number };
const exact = new Map<string, string>();
const pats: Pat[] = [];
for (const [k, v] of Object.entries(pt)) {
  if (/\{\w+\}/.test(k)) {
    const names: string[] = [];
    const src = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\w+)\\?\}/g, (_m, n: string) => { names.push(n); return n.startsWith("n") ? "([\\d.,]+)" : "(.+?)"; });
    pats.push({ re: new RegExp(`^${src}$`, "s"), names, out: v, weight: k.replace(/\{\w+\}/g, "").length });
  } else exact.set(k, v);
}
pats.sort((a, b) => b.weight - a.weight);
const keepSet = new Set(keep);

/** Text that is code or a number, never translated: token paths, routes, file names, YAML, numbers, prices. */
/** A word that ends a sentence ("Saved.") is not code; a dot or colon inside one ("llms.txt") is. */
const codeOne = (s: string) => {
  const c = s.replace(/[.:]$/, "");
  return s.includes("\n") || s.trim().length <= 2 || /^[^A-Za-z]*$/.test(s) || /^[\w@#.\-/:{}[\]=<>*$]+$/.test(c) && /[./_:#@{}=<>]|^[a-z]+[A-Z]|^[a-z0-9]+(-[a-z0-9]+)+$/.test(c);
};
/** A list of code pieces ("areia.900 · areia.50") is code too. */
/** A price in reais ("R$ 1.198,90") is a number. */
const price = (s: string) => /^R\$\s?[\d.,]+$/.test(s.trim());
export const isCode = (s: string) => codeOne(s) || price(s) || /[·|]/.test(s) && s.split(/\s*[·|]\s*/).every((p) => p !== "" && codeOne(p));

export const missing = new Set<string>();
const cache = new Map<string, string>();
const num = (s: string) => (/^\d+\.\d+$/.test(s) ? s.replace(".", ",") : /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, ".") : s);

/** Portuguese joins a preposition and an article into one word ("de o time" is "do time"). When a pattern puts
 *  de, em, por or a right before a placeholder and the value starts with an article, the two contract. */
const CONTRACT: Record<string, Record<string, string>> = {
  de: { o: "do", a: "da", os: "dos", as: "das" },
  em: { o: "no", a: "na", os: "nos", as: "nas" },
  por: { o: "pelo", a: "pela", os: "pelos", as: "pelas" },
  a: { o: "ao", a: "à", os: "aos", as: "às" },
};
export function fill(out: string, vals: Record<string, string>): string {
  return out.replace(/(?<![\p{L}])(?:(de|em|por|a|De|Em|Por|A) )?\{(\w+)\}/gu, (_x, prep: string | undefined, n: string) => {
    const v = vals[n] ?? "";
    if (!prep) return v;
    const m = /^(os|as|o|a) ([\s\S]*)$/.exec(v);
    const c = m && CONTRACT[prep.toLowerCase()][m[1]];
    if (!c) return prep + " " + v;
    return (prep[0] === prep[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c) + " " + m[2];
  });
}

function core(s: string, depth: number): string | undefined {
  const hit = exact.get(s);
  if (hit !== undefined) return hit;
  if (keepSet.has(s) || isCode(s)) return s;
  if (depth < 4) for (const p of pats) {
    const m = p.re.exec(s);
    if (!m) continue;
    const vals: Record<string, string> = {};
    let ok = true;
    p.names.forEach((n, i) => { const v = m[i + 1]; if (n.startsWith("n")) vals[n] = num(v); else if (n.startsWith("q")) vals[n] = v; else { const r = core(v, depth + 1); if (r === undefined) ok = false; vals[n] = r ?? v; } });
    if (ok) return fill(p.out, vals);
  }
  // A sentence that a page closes with its own full stop ("{title}.") reads as its entry plus the stop.
  if (s.length > 2 && s.endsWith(".") && !s.endsWith("..")) {
    const r = core(s.slice(0, -1), depth + 1);
    if (r !== undefined) return /[.?!]$/.test(r) ? r : r + ".";
  }
  // A piece set in lower case inside a sentence ("for the icon beside the label") reads as its capitalised entry.
  if (/^[a-z]/.test(s) && depth > 0) {
    const r = core(s[0].toUpperCase() + s.slice(1), depth + 1);
    if (r !== undefined) return r[0].toLowerCase() + r.slice(1);
  }
  // Text built from several sentences: each sentence on its own, and all of them must translate.
  // A run of sentences may be one entry, so the longest known run is taken first.
  const parts = s.split(/(?<=[.?!:])\s+(?=[A-Z“"0-9])/);
  if (parts.length > 1 && depth < 4) {
    const out: string[] = [];
    for (let i = 0; i < parts.length;) {
      let j = parts.length - (i === 0 ? 1 : 0);
      let hit: string | undefined;
      for (; j > i; j--) { hit = core(parts.slice(i, j).join(" "), depth + 1); if (hit !== undefined) break; }
      if (hit === undefined) return undefined;
      out.push(hit); i = j;
    }
    return out.join(" ");
  }
  return undefined;
}

/** Portuguese for one piece of English text, keeping its surrounding spaces. English mode returns it unchanged. */
export function tx(s: string): string {
  if (getLang() !== "pt") return s;
  // A contrast ratio with no words ("13.3:1") still takes the Brazilian decimal comma.
  if (!/[A-Za-z]/.test(s)) return s.replace(/\b(\d+)\.(\d+)(?=:1\b)/g, "$1,$2");
  const c = cache.get(s);
  if (c !== undefined) return c;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s)!;
  const r = core(m[2], 0);
  if (r === undefined) {
    if (!missing.has(m[2])) { missing.add(m[2]); console.warn(`[pt] missing: ${m[2]}`); }
    return s;
  }
  const out = m[1] + r + m[3];
  cache.set(s, out);
  return out;
}
/** Same as tx, for code that builds text itself (search, the Ask Gloo answers before they are parsed). */
export const t = tx;
/** For tests: what a string becomes in Portuguese, or undefined when it is missing. */
export const ptOf = (s: string) => core(s.trim(), 0);
if (typeof window !== "undefined") (window as unknown as { __ptMissing: Set<string> }).__ptMissing = missing;

/** Lower case with accents taken off, so "botao" finds "botão". */
export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** What a list filter searches: each piece in English and, in Portuguese mode, as it reads on screen. */
export const hay = (...parts: string[]) => norm(parts.map((p) => (getLang() === "pt" ? `${p} ${ptOf(p) ?? ""}` : p)).join(" "));
/** Text a person typed, or one of the suggestions they picked: the Portuguese when it is a known suggestion,
 *  otherwise exactly as typed, never reported as missing. */
export const typed = (s: string) => (getLang() === "pt" ? ptOf(s) ?? s : s);
