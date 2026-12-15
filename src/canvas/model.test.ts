import { test } from "node:test";
import assert from "node:assert/strict";
import { addVariant, allowed, blocking, emptyDraft, get, requestToken, setVal, suggestName, releaseFor, renameVariant } from "./model.ts";

test("variants inherit shape from Base until they override it", () => {
  let d = emptyDraft();
  assert.equal(get(d.V, "ghost", "radius"), "radius.md");
  d = setVal(d, "base.radius", "radius.sm");
  assert.equal(get(d.V, "ghost", "radius"), "radius.sm");
  d = setVal(d, "ghost.radius", "radius.md");
  assert.equal(get(d.V, "ghost", "radius"), "radius.md");
});

test("the gate blocks only what the draft makes worse", () => {
  const d = emptyDraft();
  assert.equal(blocking(d).length, 0, "published Button passes");
  const bad = setVal(d, "primary.text", "color.text.primary");
  assert.equal(blocking(bad).length, 1);
});

test("Gloo names the change from its contents", () => {
  let d = setVal(emptyDraft(), "secondary.fill.hover", "color.action.secondary.pressed");
  d = setVal(d, "ghost.fill.hover", "color.action.secondary.hover", "gloo");
  assert.equal(suggestName(d), "Stronger hover on secondary and ghost");
  [d] = addVariant(d, "primary");
  assert.match(suggestName(d), /^Add Subtle variant/);
});

test("renaming a published variant makes the release major", () => {
  const d = renameVariant(emptyDraft(), "ghost", "Subtle");
  assert.ok(typeof d !== "string");
  assert.match(releaseFor(d), /major/);
});

test("a requested token joins the allowed list as pending", () => {
  const d = requestToken(emptyDraft(), { name: "space.2-5", px: 10, ctx: "padX", lane: "new value" }, "base.padX.sm");
  assert.ok(allowed("padX", d).includes("space.2-5"));
  assert.equal(get(d.V, "primary", "padX.sm"), "space.2-5");
});
