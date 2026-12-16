import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const route = readFileSync(new URL("../app/api/subscribe/route.ts", import.meta.url), "utf8");

test("the API checks the renamed honeypot", () => {
  assert.match(route, /honeypotTripped\(body\.hp_field_7\)/);
  assert.doesNotMatch(route, /body\.company/);
});
