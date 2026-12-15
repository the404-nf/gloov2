import { test } from "node:test";
import assert from "node:assert/strict";
import { emitCss, flatten } from "./tokens.ts";

test("aliases become var() and dark values land in the dark block", () => {
  const prim = { color: { $type: "color", black: { $value: "#000" }, white: { $value: "#fff" } } };
  const sem = { text: { $value: "{color.black}", $extensions: { gloo: { dark: "{color.white}", usage: ["text"] } } } };
  const css = emitCss([prim, sem]);
  assert.match(css, /--text: var\(--color-black\);/);
  assert.match(css, /\[data-mode=dark\] \{[^}]*--text: var\(--color-white\);/);
  assert.deepEqual(flatten(sem)[0].usage, ["text"]);
});

test("an unknown reference fails the build", () => {
  assert.throws(() => emitCss([{ a: { $value: "{nope}" } }]), /Unknown token reference/);
});

import { emitThemes } from "./tokens.ts";
test("a theme may only remap tokens that exist", () => {
  const known = new Set(["a", "b"]);
  assert.match(emitThemes({ themes: { k: { map: { a: { light: "{b}", dark: "{b}" } } } } }, known), /\[data-ds-theme=k\]\[data-mode=dark\] \{\n  --a: var\(--b\);/);
  assert.throws(() => emitThemes({ themes: { k: { map: { zz: { light: "{b}", dark: "{b}" } } } } }, known), /unknown token zz/);
});

test("a theme that remaps a font family also re-declares the type styles built on it", () => {
  const known = new Set(["font.ui", "font.dm", "type.label"]);
  const flat = [{ path: "type.label", type: "typography", value: { fontFamily: "{font.ui}" } }];
  const css = emitThemes({ themes: { g: { map: { "font.ui": { light: "{font.dm}", dark: "{font.dm}" } } } } }, known, flat);
  assert.match(css, /\[data-ds-theme=g\]\[data-mode=light\] \{\n  --font-ui: var\(--font-dm\);\n  --type-label-family: var\(--font-dm\);/);
});
