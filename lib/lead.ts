// Email stays required until Nik says otherwise. Flip this one constant.
export const emailRequired = true;

export const LEAD_SOURCE = "triple-whale-webinar-2026-12-16";
export const NEWSLETTER_LIST = "Sharma";
export const NEWSLETTER_PRODUCT_SOURCE = "sunday-field-notes";

const EMAIL = /^[^\s@<>\u0000-\u001f]+@[^\s@<>\u0000-\u001f]+\.[^\s@<>\u0000-\u001f]+$/;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL.test(email)) return null;
  return email;
}

// Accept "@name" or "name". Keep the person's casing. One leading @ only.
export function normalizeHandle(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const handle = trimmed.startsWith("@") ? trimmed.slice(1) : trimmed;
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return null;
  return handle;
}

export function honeypotTripped(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value !== "string") return true;
  return value.trim().length > 0;
}
