import { test } from "node:test";
import assert from "node:assert/strict";
import { setVal } from "../canvas/model.ts";
import { buttonItem, canApprove, edgeLost, effective, emptyReview, FIGMA, hasConflict, nextVersion, OTHER_ITEMS, seedProposal } from "./store.ts";

test("the Figma conflict blocks approval until someone picks a value, and the pick is what merges", () => {
  const p = seedProposal(); const r = emptyReview();
  assert.ok(hasConflict(p));
  assert.equal(canApprove(p, r), false);
  assert.equal(effective(p, { ...r, conflict: "figma" }).V[FIGMA.key], FIGMA.to);
  assert.equal(effective(p, { ...r, conflict: "keep" }).V[FIGMA.key], "color.action.secondary.hover");
  assert.equal(effective(p, { ...r, conflict: "ask" }).V[FIGMA.key], "color.surface.sunken");
  assert.equal(canApprove(p, { ...r, conflict: "ask" }), true);
});

test("Lint finds the Ghost edge disappearing on the seeded hover, and Marta's value fixes it", () => {
  const p = seedProposal();
  assert.equal(edgeLost(p.draft), true);
  assert.equal(edgeLost(effective(p, { ...emptyReview(), conflict: "figma" })), false);
});

test("release version follows the biggest kind still included", () => {
  const p = seedProposal(); const items = [buttonItem(p), ...OTHER_ITEMS];
  assert.equal(nextVersion(items, []), "5.3.0");
  assert.equal(nextVersion(items, ["btn", "tok"]), "5.2.1");
  assert.equal(nextVersion(items, ["btn", "tok", "inp"]), "5.2.0");
  const renamed = { ...p, draft: setVal(p.draft, "ghost.name", "Subtle") };
  assert.equal(nextVersion([buttonItem(renamed), ...OTHER_ITEMS], []), "6.0.0");
});
