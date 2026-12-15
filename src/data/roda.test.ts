import { test } from "node:test";
import assert from "node:assert/strict";
import { reais, rodaComps, rodaPatterns, rodaRel, rodaRoute, unused } from "./roda.ts";

test("prices read the Brazilian way, and R$ never wraps away from its number", () => {
  const r = (n: number) => reais(n).replace("\u00a0", " ");
  assert.ok(reais(1).includes("\u00a0"));
  assert.equal(r(599), "R$ 599");
  assert.equal(r(1198.9), "R$ 1.198,90");
  assert.equal(r(59.9), "R$ 59,90");
});

test("23 components get a page, and with Button they are the 24 of the sheet", () => {
  assert.equal(rodaComps.length, 23);
  assert.equal(new Set(rodaComps.map((c) => c.slug)).size, 23);
  for (const p of rodaPatterns) for (const c of p.comps) assert.ok(rodaRoute(c), `${c} in ${p.name} has a page`);
});

test("Product card is made of Badge, Price and Rating, and each of them knows it", () => {
  const pc = rodaRel("product-card");
  assert.deepEqual(pc.uses[0].nodes.map((n) => n.name), ["Badge", "Price", "Rating"]);
  for (const s of ["badge", "price", "rating"]) assert.ok(rodaRel(s).usedBy.some((g) => g.nodes.some((n) => n.name === "Product card")), s);
  assert.ok(pc.uses[1].nodes.every((n) => n.route), "every token links to its page");
});

test("Toast is the one component nothing uses, so Health can list it", () => {
  assert.deepEqual(unused(), ["Toast"]);
});
