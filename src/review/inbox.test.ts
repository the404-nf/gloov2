import { test } from "node:test";
import assert from "node:assert/strict";
import { inbox, waitingOnYou } from "./inbox.ts";
import { emptyReview } from "./store.ts";
import { reach, START } from "../agent/story.ts";

test("each viewer sees what waits on them first, and the count follows the story", () => {
  const r = emptyReview();
  assert.deepEqual(waitingOnYou(inbox("ana", "Hover", r, START)).map((e) => e.id), ["mine"], "variant waits for the role");
  assert.deepEqual(waitingOnYou(inbox("leandro", "Hover", r, START)).map((e) => e.id), ["p-142", "loading", "rename"]);
  const day2 = reach(START, 4);
  assert.deepEqual(waitingOnYou(inbox("ana", "Hover", r, day2)).map((e) => e.id), ["mine", "p-142"]);
  assert.equal(waitingOnYou(inbox("ana", "Hover", { ...r, approved: true }, day2)).length, 1);
  assert.equal(inbox("ana", "Hover", { ...r, approved: true, released: true }, reach(START, 5)).some((e) => e.id === "mine" || e.id === "p-142"), false, "released leaves the list");
});

test("only what needs the viewer, or a real conflict, gets a tone", () => {
  for (const e of inbox("leandro", "Hover", emptyReview(), START)) assert.ok(!e.tone || e.group === "you" || e.tone === "warn", e.id);
});
