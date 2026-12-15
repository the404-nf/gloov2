import { test } from "node:test";
import assert from "node:assert/strict";
import { patternDefs, patternRel } from "./patterns.ts";
import { skillRel } from "./ai.ts";
import { knowledgeRel, research } from "./knowledge.ts";

test("a pattern's graph has each component once, from its parts, and every journey it is in", () => {
  for (const p of patternDefs) {
    const r = patternRel(p);
    const comps = r.uses[0].nodes.map((n) => n.name);
    assert.deepEqual(comps, [...new Set(p.parts.map((x) => x.comp))], p.id);
    assert.equal(r.usedBy[0].nodes.length, p.journeys.length, p.id);
    for (const n of r.usedBy[0].nodes) assert.ok(n.route?.startsWith("/journeys/") && !n.name.includes(", step"), p.id);
    assert.equal(r.usedBy.length, p.alsoIn.length ? 2 : 1, p.id);
  }
});

test("skill and knowledge graphs have nodes on both sides", () => {
  for (const r of [skillRel(), knowledgeRel()]) { assert.ok(r.uses.every((g) => g.nodes.length)); assert.ok(r.usedBy.every((g) => g.nodes.length)); }
  assert.equal(knowledgeRel().uses[0].nodes.length, research.sections.length);
});
