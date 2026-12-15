import { test } from "node:test";
import assert from "node:assert/strict";
import { anaOwes, canApproveVariant, parseRich, pressedVsHover, reach, sessionTotals, START, worstContrast } from "./story.ts";

test("replay moves the story forward only, and revision 2 resets the variant approval", () => {
  const approved = { ...START, roleOk: true, variantOk: true };
  assert.deepEqual(reach(approved, 2), approved, "never goes back");
  const day2 = reach(approved, 4);
  assert.equal(day2.variantOk, false);
  assert.equal(day2.roleOk, true);
  assert.equal(canApproveVariant(START), false, "variant waits for the role");
  assert.equal(canApproveVariant(day2), true);
  assert.equal(anaOwes({ ...START, asked: true }), false, "after asking for changes, the ball is with the agent");
  assert.equal(reach(START, 9).step, 5);
});

test("rich text splits into runs and keeps braces in JSON", () => {
  assert.deepEqual(parseRich('{ ⟦k|"a"⟧: 1 }'), [{ k: "", text: "{ " }, { k: "k", text: '"a"' }, { k: "", text: ": 1 }" }]);
});

test("the proposed role passes P1 everywhere and revision 2 separates pressed from hover in Joga dark", () => {
  for (const th of ["default", "joga", "rua"]) for (const m of ["light", "dark"] as const) assert.ok(worstContrast(th, m, true) >= 4.5, `${th} ${m}`);
  assert.ok(pressedVsHover("joga", "dark", true) > pressedVsHover("joga", "dark", false));
});

test("session totals add up calls and tokens", () => {
  assert.deepEqual(sessionTotals(0), { calls: 1, tokens: 412 });
  assert.equal(sessionTotals(3).calls, 6);
});
