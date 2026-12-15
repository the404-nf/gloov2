import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, fromHistory, prevVer, type VersionSet } from "./versions.ts";

const btn: VersionSet = {
  own: true,
  current: { v: "2.3.0", date: "18 Nov", line: "Focus ring moves to Info blue", changes: [["Focus ring", "focus.ring, ink", "focus.ring, Info blue"], ["Guidelines", "4 rules", "5 rules"]] },
  next: { v: "2.4.0", date: "Thursday", line: "Stronger hover", into: "5.3.0", when: "Thursday at 10:00", changes: [["Hover", "As today", "Stronger"]] },
  earlier: [
    { v: "2.2.0", date: "14 Nov", line: "Icon-only buttons need a name", changes: [["Guidelines", "3 rules", "4 rules"]] },
    { v: "2.1.0", date: "2 Nov", line: "Corner 6 to 8", changes: [["Corner", "6 pixels", "8 pixels"]] },
  ],
};

test("compare lists only what changed between a version and the current, each thing once", () => {
  assert.deepEqual(compare(btn, "2.2.0"), [{ label: "Focus ring", then: "focus.ring, ink", now: "focus.ring, Info blue" }, { label: "Guidelines", then: "4 rules", now: "5 rules" }]);
  // From 2.1.0 the guidelines changed twice: the row keeps the value at 2.1.0 and the value now.
  assert.deepEqual(compare(btn, "2.1.0").find((r) => r.label === "Guidelines"), { label: "Guidelines", then: "3 rules", now: "5 rules" });
  assert.equal(compare(btn, "2.1.0").length, 2);
  assert.deepEqual(compare(btn, "2.4.0"), [{ label: "Hover", then: "Stronger", now: "As today" }]);
  assert.deepEqual(compare(btn, "9.9.9"), []);
});

test("an item that did not change between two versions of Roda has nothing to compare", () => {
  const roda: VersionSet = { own: false, current: { v: "5.2.0", date: "4 Nov", line: "x", changes: [] }, earlier: [{ v: "5.1.2", date: "21 Oct", line: "y", changes: [] }] };
  assert.deepEqual(compare(roda, "5.1.2"), []);
});

test("earlier numbers of a Roda component come down from its own number", () => {
  assert.equal(prevVer("3.1.0"), "3.0.0"); assert.equal(prevVer("2.0.2"), "2.0.1"); assert.equal(prevVer("3.0.0"), "2.0.0");
  const s = fromHistory("3.1.0", [["2 Dec", "Error under the field"], ["14 Oct", "Label is required"]]);
  assert.equal(s.current.line, "Error under the field");
  assert.deepEqual(s.earlier.map((x) => x.v), ["3.0.0"]);
  assert.equal(fromHistory("1.0.3", [["1 Sep", "Only one"]]).earlier.length, 1);
});
