import { createHash } from "node:crypto";
import {
  LEAD_SOURCE,
  NEWSLETTER_LIST,
  NEWSLETTER_PRODUCT_SOURCE,
} from "./lead.ts";

// Same Sailthru User API call as nik-sharma-site
// lib/publisher/subscribers-provider.ts confirmNewsletter.
// Signature matches scripts/check-newsletter-provider.mjs, which matches
// the deployed subscribe handler: MD5(secret + sorted parameter values).
// https://products.zetaglobal.com/sailthru/Content/developers/api/user.html

const ENDPOINT = "https://api.sailthru.com/user";

export type SailthruEnv = {
  SAILTHRU_API_KEY?: string;
  SAILTHRU_API_SECRET?: string;
  SAILTHRU_NEWSLETTER_LIST?: string;
  NEWSLETTER_SIGNUP_ENABLED?: string;
  [key: string]: string | undefined;
};

export function newsletterConfigured(env: SailthruEnv): boolean {
  const key = env.SAILTHRU_API_KEY?.trim();
  const secret = env.SAILTHRU_API_SECRET?.trim();
  if (env.NEWSLETTER_SIGNUP_ENABLED === "false") return false;
  if (!key || !secret) return false;
  // The live site refuses to run unless this var is exactly the Sharma list.
  return env.SAILTHRU_NEWSLETTER_LIST?.trim() === NEWSLETTER_LIST;
}

export function sailthruSignature(secret: string, params: Record<string, string>): string {
  return createHash("md5")
    .update(secret.trim() + Object.values(params).sort().join(""))
    .digest("hex");
}

export class LeadError extends Error {
  code: "unavailable" | "suppressed";
  constructor(code: "unavailable" | "suppressed") {
    super(code);
    this.code = code;
  }
}

type Profile = Record<string, unknown>;

function onSharmaList(profile: Profile): boolean {
  const lists = profile.lists;
  if (!lists || typeof lists !== "object" || Array.isArray(lists)) return false;
  const value = (lists as Record<string, unknown>)[NEWSLETTER_LIST];
  return value !== undefined && value !== null && value !== 0 && value !== "0" && value !== false;
}

function suppressed(profile: Profile): boolean {
  return profile.optout_email !== "none" || !!profile.hardbounce || !!profile.hard_bounce;
}

async function sailthruCall(
  method: "GET" | "POST",
  payload: Record<string, unknown>,
  env: SailthruEnv,
  request: typeof fetch,
  signal: AbortSignal,
): Promise<Profile | null> {
  const key = env.SAILTHRU_API_KEY!.trim();
  const secret = env.SAILTHRU_API_SECRET!.trim();
  const params: Record<string, string> = {
    api_key: key,
    format: "json",
    json: JSON.stringify(payload),
  };
  params.sig = sailthruSignature(secret, params);
  const form = new URLSearchParams(params);
  const response = await request(method === "GET" ? `${ENDPOINT}?${form}` : ENDPOINT, {
    method,
    redirect: "error",
    cache: "no-store",
    signal,
    headers: method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : { Accept: "application/json" },
    body: method === "POST" ? form : undefined,
  });
  const result = (await response.json().catch(() => null)) as Profile | null;
  if (method === "GET" && result?.error === 99) {
    const email = typeof payload.id === "string" ? payload.id.toLowerCase() : "";
    const missing =
      response.status === 400 &&
      typeof result.errormsg === "string" &&
      result.errormsg.trim().toLowerCase() === `user not found with email: ${email}`;
    if (response.status === 404 || missing) return null;
  }
  if (!response.ok || !result || Array.isArray(result) || result.error || result.ok === false) {
    throw new LeadError("unavailable");
  }
  return result;
}

export type LeadWrite = {
  email: string;
  handle: string;
  timestamp: string;
};

export type LeadResult = { status: "confirmed"; existing: boolean };

// Adds the address to Sharma only when it is not already on that list.
// An existing subscriber is a success. Vars merge on Sailthru's side, so an
// update sends only the lead fields and does not resend list membership.
export async function saveNewsletterLead(
  lead: LeadWrite,
  env: SailthruEnv = process.env,
  request: typeof fetch = fetch,
  signal: AbortSignal = AbortSignal.timeout(12_000),
): Promise<LeadResult> {
  if (!newsletterConfigured(env)) throw new LeadError("unavailable");
  const existing = await sailthruCall("GET", { id: lead.email, key: "email" }, env, request, signal);
  if (existing && (typeof existing.keys !== "object" || existing.keys === null || typeof existing.optout_email !== "string")) {
    throw new LeadError("unavailable");
  }
  if (existing && suppressed(existing)) throw new LeadError("suppressed");

  const already = !!existing && onSharmaList(existing);
  const leadVars = {
    lead_source: LEAD_SOURCE,
    x_handle: lead.handle,
    lead_timestamp: lead.timestamp,
  };
  const payload: Record<string, unknown> = {
    id: lead.email,
    key: "email",
    vars: already
      ? leadVars
      : {
          source: NEWSLETTER_PRODUCT_SOURCE,
          signup_page: "https://adskill.nik.co",
          signup_entry_path: "/",
          signup_placement: "adskill",
          signup_timestamp: lead.timestamp,
          marketing_optin_sharma: true,
          signup_consent_version: "adskill-webinar-v1",
          ...leadVars,
        },
  };
  if (!already) payload.lists = { [NEWSLETTER_LIST]: 1 };

  const accepted = await sailthruCall("POST", payload, env, request, signal);
  if (accepted?.ok !== true && accepted?.ok !== 1) throw new LeadError("unavailable");
  return { status: "confirmed", existing: already };
}
