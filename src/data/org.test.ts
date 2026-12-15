import { test } from "node:test";
import assert from "node:assert/strict";
import { CHANGED_LINE, findOrgPeople, joinSentence, nameFromEmail, orgPeople, REACH, whereLine } from "./org.ts";
import { applyJoin, applyLeave, rodaInvites, emptyTeam, teamOf } from "./team.ts";
import { confirmsName } from "../lib/confirm.ts";

test("where a person works reads as one line", () => {
  assert.equal(whereLine("Owner", "Reader"), "Owner of Roda. Reader of Backstage.");
  assert.equal(whereLine("Maintainer"), "Maintainer in Roda.");
  assert.equal(whereLine("Contributor", "Contributor"), "Contributor in Roda and Backstage.");
  assert.equal(whereLine(undefined, "Owner"), "Owner of Backstage.");
});

test("People lists everyone at Ginga, invites included, and follows Team", () => {
  const t = { ...emptyTeam(), invites: [{ email: "bia.costa@ginga.example", role: "Contributor" as const }, { email: "x@ginga.example", role: "Reader" as const, di: "Backstage" as const }] };
  const rows = orgPeople(teamOf(t), t.invites);
  assert.equal(rows.length, 15);
  assert.deepEqual(rows.slice(0, 7).map((r) => r.name), ["Leandro Gravallos", "Marta Reis", "Ana Lima", "Caio Prado", "Rafa Lima", "bia.costa@ginga.example", "x@ginga.example"]);
  assert.equal(rows[0].mark, "Admin");
  assert.equal(rows[5].line, "Contributor in Roda.");
  assert.equal(rows[6].line, "Reader of Backstage.");
  assert.deepEqual(findOrgPeople(rows, "lima").map((r) => r.name), ["Ana Lima", "Rafa Lima"]);
  assert.equal(findOrgPeople(rows, "zz").length, 0);
  assert.equal(rodaInvites(t).length, 1);
  // Someone removed from Roda who has no other role leaves People too.
  const m = teamOf(emptyTeam()).find((p) => p.name === "Marta Reis")!;
  const gone = applyLeave(emptyTeam(), m, {}, "x", teamOf(emptyTeam()));
  assert.equal(orgPeople(teamOf(gone), []).some((r) => r.name === "Marta Reis"), false);
});

test("deleting for good needs the name typed exactly", () => {
  assert.equal(confirmsName("Ginga", "Ginga"), true);
  assert.equal(confirmsName(" Ginga ", "Ginga"), true);
  assert.equal(confirmsName("ginga", "Ginga"), false);
  assert.equal(confirmsName("Acm", "Ginga"), false);
});

test("an invited person joins with the role of the invite", () => {
  assert.equal(joinSentence("Leandro Gravallos", "Contributor"), "Leandro Gravallos invited you to Roda, the design infrastructure of Ginga's stores. You come in as a Contributor: you read everything, and propose changes.");
  assert.match(joinSentence("Leandro Gravallos", "Owner"), /as an Owner: /);
  assert.equal(nameFromEmail("bia.costa@ginga.example"), "Bia Costa");
  const t = applyJoin({ ...emptyTeam(), invites: [{ email: "bia.costa@ginga.example", role: "Contributor" }] }, "bia.costa@ginga.example", "Bia Costa");
  assert.equal(t.invites.length, 0);
  assert.equal(teamOf(t).find((p) => p.name === "Bia Costa")?.role, "Contributor");
});

test("every summary choice has its line", () => {
  for (const c of REACH.changed) assert.ok(CHANGED_LINE[c]);
});
