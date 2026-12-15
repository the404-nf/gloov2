import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { emitCss, emitThemes, flatten } from "./tokens.ts";

const read = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const files = [read("tokens/primitive.json"), read("tokens/semantic.json")];
const flat = files.flatMap((f) => flatten(f));
const known = new Set(flat.map((t) => t.path));
mkdirSync("src/tokens", { recursive: true });
writeFileSync("src/tokens/tokens.css", emitCss(files) + "\n" + emitThemes(read("tokens/themes.json"), known, flat));
// The flat list feeds the app (token pickers filter it by usage context).
writeFileSync("src/tokens/themes.json", JSON.stringify(read("tokens/themes.json"), null, 2));
writeFileSync("src/tokens/tokens.json", JSON.stringify(flat, null, 2));
console.log("tokens: src/tokens/tokens.css, src/tokens/tokens.json");
