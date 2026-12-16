import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const gate = readFileSync(new URL("../components/skill-gate.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const skill = readFileSync(new URL("../public/dtc-ad-creative-engine/SKILL.md", import.meta.url), "utf8");

test("the note leads with the new headline and lede", () => {
  assert.match(page, /My ad creative process\. Yours free\./);
  assert.match(page, /Drop your email and X handle/);
  assert.match(layout, /const TITLE = "My ad creative process\. Yours free\."/);
});

test("the form asks for email and X handle only, with the new button", () => {
  assert.match(gate, /name="email"/);
  assert.match(gate, /name="handle"/);
  // The only other field is the hidden honeypot.
  assert.match(gate, /className="hp" aria-hidden="true"/);
  assert.match(gate, /name="hp_field_7" type="text" tabIndex=\{-1\} autoComplete="off"/);
  assert.doesNotMatch(gate, /name="(company|website|url)"/);
  assert.match(gate, /hp_field_7: String/);
  assert.match(gate, /Get the skill/);
  assert.match(gate, /\/api\/subscribe/);
});

test("the cut sections and slop lines stay cut", () => {
  const copy = page + gate;
  for (const gone of [
    "What it hands back",
    "How it works",
    "Not for",
    "thesis",
    "stage by angle grid",
    "anti-slop line",
    "claims score",
    "actually",
    "What do I need",
    "I never buy credits",
  ]) {
    assert.ok(!copy.toLowerCase().includes(gone.toLowerCase()), "still contains: " + gone);
  }
  assert.ok(!/\u2014/.test(copy), "em dash in page copy");
});

test("the file keeps its credits line", () => {
  assert.match(skill, /## Credits/);
  assert.match(skill, /Built by Nik Sharma \(nik\.co\)/);
});
