import { test } from "node:test";
import assert from "node:assert/strict";
import { START_ROUTE } from "./router.ts";

test("the prototype opens at sign in", () => {
  assert.equal(START_ROUTE, "/sign-in");
});
