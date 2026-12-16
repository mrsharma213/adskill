import { emailRequired, honeypotTripped, normalizeEmail, normalizeHandle } from "@/lib/lead";
import { rateLimited } from "@/lib/rate-limit";
import { LeadError, saveNewsletterLead } from "@/lib/sailthru";

export const runtime = "nodejs";
export const maxDuration = 30;

const MESSAGES = {
  email: "Enter a valid email address.",
  handle: "Enter your X handle, with or without the @.",
  form: "Check the form and try again.",
  origin: "Use the form on this page.",
  wait: "Please wait a moment and try again.",
  unavailable: "I could not confirm the signup yet. Please try again in a moment.",
  suppressed: "That email is opted out of the Sunday letter. Use the preferences link in a previous one, or try another address.",
} as const;

function json(body: { ok: true } | { ok: false; error: string }, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clientIp(request: Request): string {
  const vercel = request.headers.get("x-vercel-forwarded-for");
  const forwarded = vercel || request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || "unknown";
  return ip.slice(0, 64);
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, error: MESSAGES.origin }, 403);

  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return json({ ok: false, error: MESSAGES.form }, 415);

  const raw = await request.text();
  if (raw.length > 4000) return json({ ok: false, error: MESSAGES.form }, 413);

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json({ ok: false, error: MESSAGES.form }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: MESSAGES.form }, 400);
  }

  if (honeypotTripped(body.hp_field_7)) return json({ ok: false, error: MESSAGES.form }, 400);

  const email = normalizeEmail(body.email);
  const handle = normalizeHandle(body.handle);
  if (!handle) return json({ ok: false, error: MESSAGES.handle }, 400);
  // Required for now. emailRequired in lib/lead.ts is the switch. Sailthru
  // keys the Sunday list on an address, so a handle-only lead needs another store.
  if (emailRequired && !email) return json({ ok: false, error: MESSAGES.email }, 400);
  if (!email) return json({ ok: false, error: MESSAGES.email }, 400);

  if (rateLimited(`ip:${clientIp(request)}`, 8, 10 * 60 * 1000) || rateLimited(`email:${email}`, 5, 60 * 60 * 1000)) {
    return json({ ok: false, error: MESSAGES.wait }, 429);
  }

  try {
    await saveNewsletterLead({ email, handle, timestamp: new Date().toISOString() });
    return json({ ok: true });
  } catch (error) {
    if (error instanceof LeadError && error.code === "suppressed") {
      return json({ ok: false, error: MESSAGES.suppressed }, 409);
    }
    // Fixed code only. Sailthru URLs carry the API key.
    console.error("ADSKILL_SUBSCRIBE_UNAVAILABLE");
    return json({ ok: false, error: MESSAGES.unavailable }, 503);
  }
}
