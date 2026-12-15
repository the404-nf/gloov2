import { test } from "node:test";
import assert from "node:assert/strict";
import { applyLeave, applyRole, emptyTeam, inviteRoleLine, leaveRows, ownerLine, owners, roleChange, sendLabel, splitEmails, suggestName, teamFor, teamOf, OWNERS_FOR_NOW } from "./team.ts";

const ana = () => teamOf(emptyTeam()).find((p) => p.name === "Ana Lima")!;
const marta = () => teamOf(emptyTeam()).find((p) => p.name === "Marta Reis")!;

test("emails become chips at a comma or a space, and only real ones", () => {
  assert.deepEqual(splitEmails("bia@ginga.example, tom@ginga.example, no-at, ed"), { chips: ["bia@ginga.example", "tom@ginga.example"], rest: "ed" });
  assert.deepEqual(splitEmails("Bia@Ginga.example "), { chips: ["bia@ginga.example"], rest: "" });
  assert.equal(sendLabel(0), "Send invite");
  assert.equal(sendLabel(1), "Send invite");
  assert.equal(sendLabel(2), "Send 2 invites");
});

test("an invite with chosen parts names what the role covers", () => {
  assert.equal(inviteRoleLine({ email: "a@b.co", role: "Contributor" }), "Contributor");
  const parts = { Foundations: "reads", Components: "role", Patterns: "reads", Brand: "reads", "AI assets": "reads" } as const;
  assert.equal(inviteRoleLine({ email: "a@b.co", role: "Maintainer", parts, comps: ["Input", "Select"] }), "Maintainer of Input and Select");
  assert.equal(inviteRoleLine({ email: "a@b.co", role: "Maintainer", parts: { ...parts, Components: "reads" } }), "Reader");
});

test("a role change says what happens, and never leaves Roda without an Owner", () => {
  const team = teamOf(emptyTeam());
  assert.equal(roleChange(ana(), "Maintainer", team).line, "This is Ana's role today. Nothing changes.");
  assert.equal(roleChange(ana(), "Maintainer", team).ok, false);
  assert.equal(roleChange(ana(), "Owner", team).line, "As an Owner, Ana can approve anything, release Roda and change roles. Ana keeps Button, Menu and Dialog.");
  assert.equal(roleChange(ana(), "Reader", team).line, "As a Reader, Ana can read everything and ask Gloo. Button, Menu and Dialog go back to the Owners until someone else looks after them.");
  assert.equal(roleChange(ana(), "Contributor", team).line, "As a Contributor, Ana can propose changes and no longer approves. Button, Menu and Dialog go back to the Owners until someone else looks after them.");
  const one = applyRole(emptyTeam(), marta(), "Maintainer", "test");
  const lea = teamOf(one).find((p) => p.name === "Leandro Gravallos")!;
  assert.deepEqual(owners(teamOf(one)), ["Leandro Gravallos"]);
  assert.equal(roleChange(lea, "Maintainer", teamOf(one)).ok, false);
});

test("changing a role goes on the record and shows in Team", () => {
  const t = applyRole(emptyTeam(), ana(), "Owner", "Ana takes over DesignOps while Marta is away", "11:05");
  assert.equal(teamOf(t).find((p) => p.name === "Ana Lima")!.role, "Owner");
  assert.equal(t.record[0].line, "Changed Ana Lima to Owner");
  assert.equal(t.record[0].reason, "Ana takes over DesignOps while Marta is away");
  const down = applyRole(emptyTeam(), ana(), "Reader", "x");
  assert.equal(teamOf(down).find((p) => p.name === "Ana Lima")!.looks, "");
});

test("someone leaving passes on everything they hold", () => {
  const team = teamOf(emptyTeam());
  const rows = leaveRows(marta(), team);
  assert.deepEqual(rows.map((r) => r.key), ["looks", "owner", "drafts"]);
  assert.deepEqual(rows[0].options, ["Ana Lima", "Leandro Gravallos", OWNERS_FOR_NOW]);
  assert.deepEqual(rows[1].options, ["Ana Lima", "Nobody. Leandro stays."]);
  assert.equal(rows[2].label, "3 drafts");
  assert.match(ownerLine("Ana Lima", team, "Marta Reis"), /^Ana Lima becomes an Owner\./);
  assert.match(ownerLine("Nobody. Leandro stays.", team, "Marta Reis"), /^Leandro Gravallos stays as the only Owner\./);
  const t = applyLeave(emptyTeam(), marta(), { looks: "Ana Lima", owner: "Ana Lima", drafts: "Ana Lima" }, "Marta moved to another company", team);
  const after = teamOf(t);
  assert.equal(after.some((p) => p.name === "Marta Reis"), false);
  const a = after.find((p) => p.name === "Ana Lima")!;
  assert.equal(a.role, "Owner");
  assert.equal(a.looks, "Button, Menu, Dialog, The Figma library");
  assert.equal(t.record[0].changed, "Passed on: The Figma library to Ana Lima, the Owner role to Ana Lima and drafts to Ana Lima.");
  // A Reader holds nothing.
  assert.equal(leaveRows(team.find((p) => p.name === "Edu Pires")!, team).length, 0);
});

test("Gloo suggests a name and a team from the sentence", () => {
  assert.equal(suggestName("Builds the screens of the Account area"), "Account team agent");
  assert.equal(suggestName("Reviews Account screens before they go to design review"), "Account reviewer");
  assert.equal(teamFor("Account team agent"), "The Account team");
  assert.equal(teamFor("Account reviewer"), "The Account team");
});
