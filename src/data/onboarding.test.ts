import { test } from "node:test";
import assert from "node:assert/strict";
import { AROUND_NEXT, greeting, GUIDE_ANSWERS, jobsFor, showsStart, togglePlace } from "./onboarding.ts";
import { answer } from "./ask.ts";

test("Nowhere yet excludes the other three, and they exclude it", () => {
  assert.deepEqual(togglePlace(["figma", "code"], "nowhere"), ["nowhere"]);
  assert.deepEqual(togglePlace(["nowhere"], "docs"), ["docs"]);
  assert.deepEqual(togglePlace(["figma"], "code"), ["figma", "code"]);
  assert.deepEqual(togglePlace(["figma", "code"], "figma"), ["code"]);
});

test("Start here greets by role and offers three jobs", () => {
  assert.equal(greeting({ name: "Leandro Gravallos", role: "Owner" }), "Roda is in Gloo.");
  assert.equal(greeting({ name: "Bia Costa", role: "Contributor" }), "Welcome, Bia. You are a Contributor here.");
  assert.equal(greeting({ name: "Ana Lima", role: "Maintainer", looks: "Button, Menu, Dialog" }), "Welcome, Ana. You are a Maintainer of Button, Menu and Dialog.");
  for (const role of ["Owner", "Contributor", "Reader"] as const) assert.equal(jobsFor({ name: "X", role }, 0).length, 3);
  const ana = { name: "Ana Lima", role: "Maintainer" as const, looks: "Button, Menu, Dialog" };
  assert.equal(jobsFor(ana, 2)[0].line, "2 proposals for Button");
  assert.deepEqual(jobsFor(ana, 0).map((j) => j.id), ["read", "reach"]);
  assert.equal(jobsFor(ana, 1)[1].button, "Open Button");
});

test("Start here leaves when hidden or when every job is done", () => {
  const jobs = jobsFor({ name: "X", role: "Reader" }, 0);
  assert.equal(showsStart(undefined, jobs), true);
  assert.equal(showsStart({ done: ["find", "ask"], hidden: false }, jobs), true);
  assert.equal(showsStart({ done: ["find", "ask", "follow"], hidden: false }, jobs), false);
  assert.equal(showsStart({ done: [], hidden: true }, jobs), false);
});

test("Show me around is answered by role, with three questions after it", () => {
  const t = answer("Show me around", "Contributor");
  assert.equal(t.rich?.[0], "Roda has three parts.");
  assert.match(t.rich!.at(-1)!, /^You are a Contributor, so you can propose\./);
  assert.deepEqual(t.next, AROUND_NEXT);
  for (const q of AROUND_NEXT) assert.ok(GUIDE_ANSWERS[q] && answer(q, "Reader").rich);
});
