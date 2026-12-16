import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { honeypotTripped, normalizeEmail, normalizeHandle, LEAD_SOURCE, NEWSLETTER_LIST } from "../lib/lead.ts";
import { rateLimited, resetRateLimit } from "../lib/rate-limit.ts";
import { newsletterConfigured, sailthruSignature, saveNewsletterLead, type SailthruEnv } from "../lib/sailthru.ts";

const env: SailthruEnv = {
  SAILTHRU_API_KEY: "test-api-key",
  SAILTHRU_API_SECRET: "test-api-secret",
  SAILTHRU_NEWSLETTER_LIST: "Sharma",
};

test("signature matches the live subscribe handler", () => {
  const params = { api_key: "test-api-key", format: "json", json: JSON.stringify({ list: "Sharma" }) };
  const sig = sailthruSignature("test-api-secret", params);
  const expected = createHash("md5")
    .update("test-api-secret" + Object.values(params).sort().join(""))
    .digest("hex");
  assert.equal(sig, expected);
  assert.equal(sig, "b9402c29d3f6a578f46abc32c9db005a");
});

test("credentials must match the Sharma list and are trimmed", () => {
  assert.equal(newsletterConfigured(env), true);
  assert.equal(newsletterConfigured({ ...env, SAILTHRU_API_KEY: "  test-api-key\n" }), true);
  assert.equal(newsletterConfigured({ ...env, SAILTHRU_NEWSLETTER_LIST: "Other" }), false);
  assert.equal(newsletterConfigured({ ...env, SAILTHRU_API_SECRET: "" }), false);
  assert.equal(newsletterConfigured({ ...env, NEWSLETTER_SIGNUP_ENABLED: "false" }), false);
});

test("email and X handle normalization", () => {
  assert.equal(normalizeEmail("  Person@Example.com "), "person@example.com");
  assert.equal(normalizeEmail("not-an-email"), null);
  assert.equal(normalizeEmail(""), null);
  assert.equal(normalizeHandle("@Nik_Sharma"), "Nik_Sharma");
  assert.equal(normalizeHandle("  nik "), "nik");
  assert.equal(normalizeHandle("@@nik"), null);
  assert.equal(normalizeHandle("has space"), null);
  assert.equal(normalizeHandle("thisnameiswaytoolong"), null);
  assert.equal(honeypotTripped(""), false);
  assert.equal(honeypotTripped("http://spam"), true);
  assert.equal(honeypotTripped(["x"]), true);
});

function profile(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

test("a new reader is added to Sharma once, with the handle and source", async () => {
  const calls: { method: string; payload: Record<string, unknown> }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    const raw = new URL(url).searchParams.get("json") ?? new URLSearchParams(String(init?.body)).get("json");
    const payload = JSON.parse(raw || "{}") as Record<string, unknown>;
    calls.push({ method: init?.method || "GET", payload });
    if ((init?.method || "GET") === "GET") {
      return profile({ error: 99, errormsg: "User not found with email: person@example.com" }, 400);
    }
    return profile({ ok: true });
  };
  const result = await saveNewsletterLead(
    { email: "person@example.com", handle: "nik", timestamp: "2026-12-16T15:00:00.000Z" },
    env,
    fetchImpl,
  );
  assert.deepEqual(result, { status: "confirmed", existing: false });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].method, "GET");
  const posted = calls[1].payload;
  assert.deepEqual(posted.lists, { [NEWSLETTER_LIST]: 1 });
  const vars = posted.vars as Record<string, unknown>;
  assert.equal(vars.lead_source, LEAD_SOURCE);
  assert.equal(vars.x_handle, "nik");
  assert.equal(vars.lead_timestamp, "2026-12-16T15:00:00.000Z");
  assert.equal(vars.source, "sunday-field-notes");
  assert.equal(String(urlSecret(calls)), "");
});

function urlSecret(calls: { method: string; payload: Record<string, unknown> }[]) {
  return JSON.stringify(calls).includes("test-api-secret") ? "secret leaked into payload" : "";
}

test("an existing Sharma subscriber is not subscribed again", async () => {
  const calls: Record<string, unknown>[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    const raw = new URL(url).searchParams.get("json") ?? new URLSearchParams(String(init?.body)).get("json");
    const payload = JSON.parse(raw || "{}") as Record<string, unknown>;
    if ((init?.method || "GET") === "GET") {
      return profile({
        keys: { email: "person@example.com" },
        optout_email: "none",
        lists: { Sharma: "Wed, 01 Dec 2026 12:00:00 -0500" },
        vars: { source: "sunday-field-notes", signup_timestamp: "2026-01-01T00:00:00.000Z" },
      });
    }
    calls.push(payload);
    return profile({ ok: 1 });
  };
  const result = await saveNewsletterLead(
    { email: "person@example.com", handle: "maxx", timestamp: "2026-12-16T18:00:00.000Z" },
    env,
    fetchImpl,
  );
  assert.equal(result.existing, true);
  assert.equal(calls.length, 1);
  assert.equal("lists" in calls[0], false);
  const vars = calls[0].vars as Record<string, unknown>;
  assert.equal(vars.x_handle, "maxx");
  assert.equal(vars.lead_source, LEAD_SOURCE);
  assert.equal(vars.lead_timestamp, "2026-12-16T18:00:00.000Z");
  assert.equal("source" in vars, false);
  assert.equal("signup_timestamp" in vars, false);
});

test("an opted-out reader is not written and is not a success", async () => {
  let posts = 0;
  const fetchImpl: typeof fetch = async (_input, init) => {
    if ((init?.method || "GET") === "POST") posts += 1;
    return profile({ keys: { email: "person@example.com" }, optout_email: "all", lists: {} });
  };
  await assert.rejects(
    saveNewsletterLead({ email: "person@example.com", handle: "nik", timestamp: "2026-12-16T18:00:00.000Z" }, env, fetchImpl),
    /suppressed/,
  );
  assert.equal(posts, 0);
});

test("rate limit trips before the shared budget is ignored", () => {
  resetRateLimit();
  assert.equal(rateLimited("ip:test", 2, 1000, 0), false);
  assert.equal(rateLimited("ip:test", 2, 1000, 10), false);
  assert.equal(rateLimited("ip:test", 2, 1000, 20), true);
  resetRateLimit();
});
