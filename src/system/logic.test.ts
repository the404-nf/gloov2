import { test } from "node:test";
import assert from "node:assert/strict";
import { canRemind, compare, DAY, findComponents, healthBar, score } from "./logic.ts";
import { compareGroups, componentGroups, counts, issues, people, principles } from "../data/system.ts";
import { pointsTo } from "../lib/tokens.ts";
import { alwaysSent, alwaysWords, categories, checkout, entries, findJourneys, journeyRel, journeys } from "../data/journeys.ts";
import { benchResult, rodaGuide, findAssets, reviewScreen } from "../data/ai.ts";

test("health is 92 and the bar adds up to 100", () => {
  assert.equal(score(issues), 92);
  const bar = healthBar(issues, [1]);
  assert.equal(bar.reduce((n, s) => n + s.flex, 0), 100);
  assert.deepEqual(bar.map((s) => s.kind), ["ok", "lost", "fixing", "lost"]);
  assert.deepEqual(healthBar([], []), [{ kind: "full", flex: 100 }]);
});

test("remind only after a day of waiting", () => {
  assert.equal(canRemind(0, 5), true);
  assert.equal(canRemind(1000, 1000 + DAY / 2), false);
  assert.equal(canRemind(1000, 1000 + DAY), true);
});

test("search filters as you type and drops empty groups", () => {
  assert.deepEqual(findComponents(componentGroups, "filter").flatMap((g) => g.items.map((c) => c.name)), ["Chip"]);
  assert.equal(findComponents(componentGroups, "zzz").length, 0);
  assert.equal(findComponents(componentGroups, " ").length, 8);
});

test("demo numbers agree across pages", () => {
  assert.equal(componentGroups.flatMap((g) => g.items).length, counts.components);
  assert.equal(principles.length, counts.principles);
});

test("compare themes: 6 tokens differ, the rest read Same", () => {
  for (const mode of ["light", "dark"] as const) {
    const out = compare(compareGroups, mode, pointsTo);
    assert.equal(out.reduce((n, g) => n + g.differ, 0), 9);
  }
  const color = compare(compareGroups, "light", pointsTo)[0];
  assert.deepEqual(color.rows[0].cells.map((c) => c.label), ["areia.900", "brasa.500", "jeans.700"]);
  assert.equal(color.rows[6].cells[1].same, true);
});

import { byMonth, findDecisions, tokenize } from "./logic.ts";
import { decisions } from "../data/decisions.ts";

test("decisions: search, about filters that must all match, one subject, months newest first", () => {
  assert.deepEqual(findDecisions(decisions, "corner", [], "").map((d) => d.id), ["corner-theme", "corner-6"]);
  assert.equal(findDecisions(decisions, "ana lima", [], "").length, 5);
  assert.deepEqual(findDecisions(decisions, "", ["tokens", "themes"]).map((d) => d.id), ["focus-blue", "semantic-primitives"]);
  assert.deepEqual(findDecisions(decisions, "", [], "Button").map((d) => d.id), ["no-danger", "icon-name", "corner-theme", "corner-6"]);
  assert.equal(findDecisions(decisions, "zzz", []).length, 0);
  const g = byMonth(decisions);
  assert.deepEqual(g.map((x) => x.month), ["December 2026", "November 2026", "October 2026"]);
  assert.equal(g[1].items[0].id, "focus-blue");
  assert.ok(decisions.every((d) => d.title.length <= 80));
});

test("code: comments, quotes and keywords get a tone, the rest stays plain and nothing is lost", () => {
  const src = "import { Button } from '@ginga/roda-web' // web\nconst a = \"x\"";
  const out = tokenize(src);
  assert.equal(out.map((t) => t.t).join(""), src);
  assert.deepEqual(out.filter((t) => t.k).map((t) => [t.k, t.t]), [["k", "import"], ["k", "from"], ["s", "'@ginga/roda-web'"], ["c", "// web"], ["k", "const"], ["s", "\"x\""]]);
});

import { themeLine, tokenCode, tokenRel } from "./objectData.ts";
import { buttonRel } from "../data/decisions.ts";

test("relationships: Button is used in 14 places and uses 11 things; token pages read the token source", () => {
  assert.equal(buttonRel.usedBy.flatMap((g) => g.nodes).length, 14);
  assert.equal(buttonRel.uses.flatMap((g) => g.nodes).length, 11);
  assert.equal(themeLine("action.primary.background"), "Changed by Ginga Joga and Ginga Rua");
  assert.equal(themeLine(undefined), "Same in every theme");
  const r = tokenRel("action.primary.background", "Primary action");
  assert.deepEqual(r.uses[0].nodes.map((n) => n.name).sort(), ["areia.50", "areia.900", "brasa.500", "jeans.300", "jeans.700"]);
  assert.deepEqual(r.uses[0].nodes.find((n) => n.name === "brasa.500")!.rows, [["Variation", "Light and dark"], ["Themes", "Ginga Joga only"], ["Value", "#ff4b14"]]);
  assert.equal(r.usedBy[0].nodes.length, 4);
  const t = tokenRel("text.primary", "Primary text");
  assert.deepEqual(t.uses[0].nodes.map((n) => [n.name, n.rows![1][1]]), [["areia.900", "Ginga only"], ["areia.50", "Ginga only"], ["carvao.900", "Ginga Joga only"], ["carvao.100", "Ginga Joga only"], ["linho.900", "Ginga Rua only"], ["linho.50", "Ginga Rua only"]]);
  assert.deepEqual(t.usedBy.map((g) => g.nodes.length), [24, 6]);
  const css = tokenCode("action.primary.background", "x").web!.files[0].code;
  assert.match(css, /:root \{\n  --color-action-primary-background: var\(--areia-900\);/);
  assert.match(css, /\[data-theme="joga"\] \{\n  --color-action-primary-background: var\(--brasa-500\);/);
  assert.doesNotMatch(tokenCode("focus.ring", "x").web!.files[0].code, /data-theme/);
});

test("the Checkout journey graph and the business index agree with their sources", () => {
  const rel = journeyRel();
  assert.equal(rel.uses[0].nodes.length, 5);
  assert.equal(rel.usedBy[0].nodes.length, 3);
  for (const s of checkout.steps) for (const p of s.patterns) assert.ok(rel.uses[0].nodes.some((n) => n.name === p), p);
  assert.equal(rel.uses[0].nodes.find((n) => n.name === "Bag")!.line, "In Bag");
  // Components come only from patterns with a page, each with its own route.
  assert.ok(rel.uses[1].nodes.length > 0 && rel.uses[1].nodes.every((n) => n.route?.startsWith("/components/")));
  assert.equal(rel.uses[1].nodes.find((n) => n.name === "Order summary")!.line, "In Bag and Payment");
  const keys = [...alwaysSent, ...categories.flatMap(([, ks]) => ks)];
  assert.deepEqual([...keys].sort(), Object.keys(entries).sort());
  assert.equal(alwaysWords(), 26);
});

test("journey search matches names, lines and step names", () => {
  const names = (q: string) => findJourneys(q).map((j) => j.name);
  assert.equal(findJourneys("").length, 6);
  assert.deepEqual(names("address"), ["Checkout"]);
  assert.deepEqual(names("refund"), ["Return an item"]);
  assert.deepEqual(names("  CODE "), ["Sign up", "Sign in"]);
  assert.deepEqual(names("zzz"), []);
  assert.deepEqual(journeys.find((j) => j.id === "checkout")!.steps.map(([n]) => n), checkout.steps.map((s) => s.name));
});

test("AI assets search and the test bench", () => {
  assert.deepEqual(findAssets("").map((g) => g.items.length), [5, 2, 4]);
  assert.deepEqual(findAssets("voice").map((g) => g.items.map((a) => a.name)), [["Write in Ginga's voice"], ["UX writing guide"]]);
  assert.deepEqual(findAssets("zzz"), []);
  assert.deepEqual(benchResult(reviewScreen, "draft", "examples")[0], "5 of 6 pass.");
  assert.deepEqual(benchResult(rodaGuide, 3, "examples")[0], "6 of 6 pass.");
  assert.match(benchResult(reviewScreen, 3, "run")[1], /^Ran version 3 in 9 seconds\.$/);
});

// ---------- Handoff 8 ----------
import { findPerson, person, personRoute } from "../data/people.ts";
import { answer, askScope, pastChats } from "../data/ask.ts";
import { research } from "../data/knowledge.ts";

test("a person page: Ana's agent view is the preview's, and nobody's lists what waits on them", () => {
  const ana = person(findPerson("ana-lima")!);
  assert.equal(ana.head, "Maintainer. Looks after Button, Menu and Dialog.");
  assert.equal(ana.yaml, `id: person.ana-lima
type: person
role: maintainer
team: checkout
looks_after: [component.button, component.menu, component.dialog]
may:
  - approve proposals on what this person looks after
  - propose a change to anything in Roda
may_not:
  - release
  - change roles
for_agents:
  - a proposal that touches Button, Menu or Dialog goes to this person
  - never write to a person directly. A proposal is how you reach them.
  - do not say when they will answer`);
  for (const p of people) {
    assert.ok(findPerson(personRoute(p.name).slice(13)), p.name);
    const x = person(p);
    assert.doesNotMatch(x.yaml, /review(ing)?:|waiting|last_seen|status/, p.name);
    assert.ok(x.activity.length > 0, p.name);
  }
});

test("Ask Gloo: suggestions follow Button, answers are fixed, a gap offers a draft", () => {
  assert.deepEqual(askScope("Button").suggestions, ["Which button do I use to delete something?", "Where is Button used?", "What changed in version 2.4.0?"]);
  assert.equal(askScope("Color").chip, "Color");
  assert.equal(answer("Do we have a date picker?").missing, "Add a Date picker");
  assert.match(answer("And to cancel inside that confirm?").a, /^The Ghost Button/);
  assert.equal(answer("what is the meaning of life").from.length, 0);
  for (const c of pastChats) for (const t of c.turns) assert.deepEqual(answer(t.q).a, t.a, t.q);
  assert.deepEqual(pastChats.map((c) => c.when), ["Today", "Yesterday", "2 Dec", "28 Nov", "26 Nov"]);
});

test("a knowledge source shows six of its fourteen sections, and every summary row has one", () => {
  assert.equal(research.sections.length, 14);
  assert.equal(research.sections.length - research.shown, 8);
  for (const [name] of research.says) assert.ok(research.sections.some((s) => s.name === name), name);
});

// ---------- Handoff 9 ----------
import { isQuestion, search } from "../data/search.ts";
import { canPropose, checkValue, datePicker } from "../data/making.ts";
import { findPatterns, patternCount } from "../data/patterns.ts";
import { destructiveDraft, differs } from "../canvas/model.ts";

test("search or ask: a name lists pages, a question goes to Ask Gloo first, nothing found offers only the ask", () => {
  assert.equal(isQuestion("which button do I use to delete?"), true);
  assert.equal(isQuestion("how big is a touch target"), true);
  assert.equal(isQuestion("button"), false);
  const b = search("button");
  assert.equal(b.question, false);
  assert.deepEqual(b.hits.map((h) => h.kind), ["Component", "Component", "Token", "Principle", "Proposal", "Decision"]);
  assert.ok(b.hits.length <= 6);
  assert.deepEqual(search("which button do I use to delete?").hits.map((h) => h.name), ["Button", "Confirm", "Add a Destructive Button"]);
  assert.equal(search("date picker").hits.length, 0);
  assert.equal(search("Address").hits[0].name, "Address form");
});

test("a new value: Gloo places it among the reds of Erro, flags a near duplicate and refuses an existing one", () => {
  const a = checkValue("#D92D20");
  assert.deepEqual([a.name, a.duplicate, a.contrast], ["erro.450", false, "4.8 to 1 on white. Passes for text."]);
  assert.match(checkValue("#B82424").near, /close to erro.600/);
  assert.equal(checkValue("#D12B2B").duplicate, true);
});

test("a new component is proposed only when its contract is complete; a variant shows only what it changes", () => {
  assert.equal(canPropose(datePicker.contract), false);
  assert.equal(canPropose(datePicker.contract.map(([a, b]) => [a, b, true] as [string, string, boolean])), true);
  const d = destructiveDraft();
  assert.deepEqual(differs(d, "v1").map((x) => [x.field, x.pending]), [["Fill", true], ["Label", false]]);
  assert.equal(patternCount, 15);
  assert.deepEqual(findPatterns("tooltip").length, 0);
  assert.deepEqual(findPatterns("address").flatMap((g) => g.items.map((p) => p.name)), ["Address form", "Saved addresses"]);
});

// ---- handoff 10: Releases list and the guidelines editor ----
import { byYear, changesSince, findReleases, released as relList } from "../data/releases.ts";
import { releaseState } from "../review/useReleases.ts";
import { emptyReview, seedProposal } from "../review/store.ts";
import { START } from "../agent/story.ts";
import { agentYaml, baseDraft, canPropose as canProposeGuide, changes, checks, DANGER_RULE, emptyRule, reviewLine } from "../data/guidelines.ts";

test("find a change searches inside a release, not only its line", () => {
  assert.deepEqual(findReleases(relList, "radius").map((r) => r.version), ["5.2.0"]);
  assert.deepEqual(findReleases(relList, "corner").map((r) => r.version), ["5.2.0"]);
  assert.equal(findReleases(relList, "zzz").length, 0);
  assert.deepEqual(byYear(relList).map((y) => [y.year, y.count]), [[2026, 9], [2025, 14]]);
  const y = changesSince(relList, "5.0.0", "5.2.0");
  assert.equal((y.match(/- version:/g) ?? []).length, 4);
  assert.match(y, /not_on: \[ios\]/);
});

test("the list and the next release read the same store", () => {
  const p = seedProposal();
  const s0 = releaseState(p, emptyReview(), START);
  assert.deepEqual([s0.current, s0.next?.version, s0.next?.line], ["5.2.0", "5.3.0", "A minor release. 3 changes merged so far."]);
  assert.equal(s0.nextRoute, "/releases/5.3.0");
  const held = releaseState(p, { ...emptyReview(), held: ["inp", "tok", "doc"] }, START);
  assert.equal(held.next, null, "nothing merged, so no row");
  const out = releaseState(p, { ...emptyReview(), approved: true, released: true }, START);
  assert.equal(out.current, "5.3.0");
  assert.equal(out.list[0].version, "5.3.0");
  assert.equal(out.list[0].note, "iOS has not shipped it yet");
  const both = releaseState(p, { ...emptyReview(), approved: true, released: true }, { ...START, step: 5, roleOk: true, variantOk: true });
  assert.deepEqual([both.current, both.list[0].version, both.next], ["5.4.0", "5.4.0", null]);
  const waiting = releaseState(p, { ...emptyReview(), approved: true, released: true }, { ...START, step: 4, roleOk: true, variantOk: true });
  assert.equal(waiting.next?.version, "5.4.0");
});

test("a rule's strength decides its review, and a failed check stops proposing", () => {
  const base = baseDraft();
  assert.equal(changes(base, base).length, 0);
  assert.equal(canProposeGuide(base, false), false, "nothing to propose yet");
  const wording = { ...base, rules: base.rules.map((r) => (r.id === "btn.verb-label" ? { ...r, why: "People scan buttons." } : r)) };
  assert.deepEqual(changes(base, wording).map((c) => c.what), ["Reason rewritten"]);
  assert.equal(reviewLine(changes(base, wording)), "Only wording changed, so one reviewer is enough.");
  assert.equal(canProposeGuide(wording, false), true);
  const must = { ...base, rules: base.rules.map((r) => (r.id === "btn.verb-label" ? { ...r, level: "must" as const } : r)) };
  assert.match(reviewLine(changes(base, must)), /new Must goes to a full review/);
  const danger = { ...base, rules: [...base.rules, DANGER_RULE] };
  const ck = checks(danger, false);
  assert.equal(ck.find((c) => c.label === "Rules match Button")?.ok, false);
  assert.match(ck[1].detail, /Add a Destructive Button/);
  assert.equal(canProposeGuide(danger, false), false);
  assert.equal(checks({ ...base, rules: [...base.rules, emptyRule(6)] }, false)[0].detail, "5 of 6");
  const people = { ...wording, rules: wording.rules.map((r) => (r.id === "btn.ghost-toolbar" ? { ...r, readBy: "people" as const } : r)) };
  const y = agentYaml(people, base);
  assert.match(y, /btn.verb-label {9}# changed in this draft/);
  assert.doesNotMatch(y, /ghost-toolbar/, "a block read only by people is not sent to agents");
});

test("once 5.4.0 is out, 5.3.0 shipped on its Thursday window before it", () => {
  const s = releaseState(seedProposal(), emptyReview(), { ...START, step: 5, roleOk: true, variantOk: true });
  assert.deepEqual(s.list.slice(0, 2).map((r) => r.version), ["5.4.0", "5.3.0"]);
  assert.equal(s.next, null);
});

// ---- handoff 11: the record ----
import { byDay, dayLabel, findRecord, older, recordOf, recordYaml } from "../data/record.ts";

test("the record follows the story, and only an override carries the dot", () => {
  const p = seedProposal();
  const seed = recordOf(p, emptyReview(), START);
  assert.deepEqual(seed.map((l) => l.id), ["kb-sync", "override", "figma", "hover", "typos", "p142", "connect"]);
  assert.deepEqual(seed.filter((l) => l.override).map((l) => l.id), ["override"]);
  assert.ok(seed.filter((l) => l.kind === "agents").every((l) => /with Rafa Lima|for Marta Reis/.test(l.line)), "an agent's line names its person");
  const done = recordOf(p, { ...emptyReview(), conflict: "keep", resolvedBy: "ana", approved: true, released: true }, { step: 5, asked: true, roleOk: true, variantOk: true });
  assert.ok(["rel-540", "rel-53", "ok-hover", "conflict", "ok-142", "role", "rev2", "asked"].every((id) => done.some((l) => l.id === id)));
  assert.equal(done.find((l) => l.id === "conflict")?.line, "Kept the proposal over the Figma change on Ghost hover");
  assert.deepEqual(byDay(done).map((d) => d.label), ["Today", "Thursday 4 Dec", "Wednesday 3 Dec", "Tuesday 2 Dec"]);
  assert.equal(dayLabel("2026-12-08"), "Today");
  assert.deepEqual(findRecord(done, "", "integrations").map((l) => l.id), ["figma"]);
  assert.equal(findRecord(done, "zzz", "all").length, 0);
  const y = recordYaml([...done, ...older]);
  assert.equal((y.match(/- at:/g) ?? []).length, 5);
  assert.match(y, /at: 2026-12-04T16:00\n    by: person.leandro\n    did: released/);
  assert.match(y, /more: \d+ older entries/);
});

// ---- handoff 15, part 4: shop patterns and journeys ----
import { findPattern, patternCode, patternDefs, patternYaml } from "../data/patterns.ts";
import { findJourney, searchToBag } from "../data/journeys.ts";
import { rodaPatterns } from "../data/roda.ts";

test("the five pattern pages match the Roda pattern list, and their code names every part", () => {
  assert.deepEqual(patternDefs.map((p) => p.id), ["product-list", "buy-box", "bag", "address-form", "payment"]);
  for (const p of patternDefs) {
    assert.ok(findPattern(p.id));
    assert.ok(rodaPatterns.some((r) => r.name === p.name), p.name);
    const y = patternYaml(p);
    assert.match(y, new RegExp(`id: pattern\\.${p.id}`));
    for (const ch of ["web", "ios", "android"] as const) assert.ok(patternCode(p, ch).length > 0);
  }
});

test("From search to bag has its own page and graph", () => {
  assert.equal(findJourney("search-to-bag"), searchToBag);
  assert.equal(findJourney("add-to-cart"), undefined);
  const rel = journeyRel(searchToBag);
  assert.deepEqual(rel.uses[0].nodes.map((n) => n.name), ["Product list with filters", "Buy box", "Bag"]);
  assert.ok(rel.uses[1].nodes.some((n) => n.name === "Size picker"));
  assert.equal(rel.usedBy[0].nodes[0].line, "All 3 steps, on Web");
});
