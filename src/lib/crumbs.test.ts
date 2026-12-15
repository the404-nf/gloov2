import { test } from "node:test";
import assert from "node:assert/strict";
import { crumbLinks } from "./crumbs.ts";

const pages: [string, string[]][] = [["/foundations", ["Foundations"]], ["/foundations/color", ["Foundations", "Color"]], ["/team", ["Team"]], ["/integrations/session", ["Team", "Checkout team agent"]], ["/team/session", ["Team", "Checkout team agent"]]];

test("every crumb but the last links to its own page, and a crumb with no page stays text", () => {
  assert.deepEqual(crumbLinks(["Foundations", "Color", "Primary text"], pages), ["/foundations", "/foundations/color", undefined]);
  assert.deepEqual(crumbLinks(["Team", "Checkout team agent", "Session"], pages), ["/team", "/team/session", undefined]);
  assert.deepEqual(crumbLinks(["Settings", "Looks"], pages), [undefined, undefined]);
  assert.deepEqual(crumbLinks(["Overview"], pages), [undefined]);
});
