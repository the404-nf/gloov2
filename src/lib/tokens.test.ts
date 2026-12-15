import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast, forUsage, hex, label, pointsTo, px, whyHidden, token } from "./tokens.ts";

test("themes remap through to primitives per mode", () => {
  assert.equal(hex("color.action.primary.background", "light", "default"), "#1a1714");
  assert.equal(hex("color.action.primary.background", "dark", "joga"), "#ff4b14");
});

test("usage context filters what a field may offer", () => {
  const inset = forUsage("space.", ["control-inset"]).map((t) => label(t.path));
  assert.deepEqual(inset, ["space.1", "space.1.5", "space.2", "space.3", "space.4"]);
  assert.equal(px("space.18"), 72);
  assert.equal(whyHidden(token("space.18")!), "page layout only");
});

test("contrast follows WCAG", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
});

test("a semantic token points one step down, per theme and mode", () => {
  assert.equal(pointsTo("color.action.primary.background"), "areia.900");
  assert.equal(pointsTo("color.action.primary.background", "dark"), "areia.50");
  assert.equal(pointsTo("color.action.primary.background", "light", "joga"), "brasa.500");
});

test("Roda's contrast facts the demo relies on", () => {
  // White on Brasa 500 fails, so Ginga Joga puts dark text on it. Brasa 600 is the one for white text. Limão always takes dark text.
  assert.equal(contrast(hex("color.brasa.500"), "#ffffff").toFixed(1), "3.4");
  assert.ok(contrast(hex("color.brasa.600"), "#ffffff") >= 4.5);
  assert.ok(contrast(hex("color.action.primary.background", "light", "joga"), hex("color.action.primary.foreground", "light", "joga")) >= 4.5);
  assert.ok(contrast(hex("color.limao.500"), hex("color.areia.900")) >= 4.5);
  assert.ok(contrast(hex("color.limao.500"), "#ffffff") < 3);
});
