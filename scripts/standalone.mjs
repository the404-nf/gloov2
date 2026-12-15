// Packs dist/ into one self-contained HTML file to share: JS, CSS and fonts inlined, opens from disk.
// Run after `pnpm build`. Output: dist-standalone/gloo-prototype.html
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = "dist", assets = join(dist, "assets"), out = "dist-standalone";
const files = readdirSync(assets);
const pick = (ext) => files.find((f) => f.endsWith(ext));

let css = readFileSync(join(assets, pick(".css")), "utf8");
// Keep latin and latin-ext faces only (the prototype's copy), woff2 only, each as a data URI.
css = css.replace(/@font-face\{[^}]*\}/g, (face) => {
  if (/-(cyrillic|greek|vietnamese)(-ext)?-/.test(face)) return "";
  return face
    .replace(/,url\(\.\/[^)]+\.woff\) format\("woff"\)/g, "")
    .replace(/url\(\.\/([^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(assets, f)).toString("base64")})`);
});
const js = readFileSync(join(assets, pick(".js")), "utf8").replace(/<\/script/gi, "<\\/script");

const html = readFileSync(join(dist, "index.html"), "utf8")
  .replace(/<script type="module"[^>]*><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace("</body>", () => `<script type="module">${js}</script>\n</body>`);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "gloo-prototype.html"), html);
console.log(`${out}/gloo-prototype.html, ${(html.length / 1024).toFixed(0)} KB`);
