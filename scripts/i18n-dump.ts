// Prints the English strings of some files that Portuguese does not cover yet, one per line: kind, text.
import { extract } from "./i18n-extract.ts";
import { ptOf } from "../src/i18n/t.ts";
import { setLangForTests } from "../src/i18n/lang.ts";
setLangForTests("pt");
const files = process.argv.slice(2);
const seen = new Set<string>();
for (const f of extract()) {
  if (files.length && !files.some((x) => f.file.includes(x))) continue;
  if (seen.has(f.text)) continue; seen.add(f.text);
  if (f.kind === "tpl") { console.log(`${f.file}\ttpl\t${f.text}`); continue; }
  if (ptOf(f.text) === undefined) console.log(`${f.file}\t${f.kind}\t${f.text}`);
}
