"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WEBINAR_GOOGLE, WEBINAR_ICS } from "@/lib/webinar";
import { MobyLink } from "@/components/moby-link";

const UNLOCKED = "adskill.unlocked";
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;

type Phase = "form" | "loading" | "success" | "error";
type FieldErrors = { email?: string; handle?: string };

// "@name" or "name" both work. One leading @ only.
export function cleanHandle(value: string): string {
  const trimmed = value.trim();
  return trimmed.startsWith("@") ? trimmed.slice(1) : trimmed;
}

export function SkillGate({ id, compact = false }: { id: string; compact?: boolean }) {
  const emailId = id + "-email";
  const handleId = id + "-handle";
  const emailErrorId = id + "-email-error";
  const handleErrorId = id + "-handle-error";
  const errorId = id + "-error";
  const noteId = id + "-note";
  const trapId = useId() + "-hp";
  const pending = useRef(false);
  const submitted = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const handleRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("form");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    const unlock = () => setPhase("success");
    try {
      if (sessionStorage.getItem(UNLOCKED) === "1") setPhase("success");
    } catch {
      /* private mode can block storage; the form still works */
    }
    window.addEventListener("adskill:unlocked", unlock);
    return () => window.removeEventListener("adskill:unlocked", unlock);
  }, []);

  // Only the form someone just used takes focus, so it lands on the download.
  useEffect(() => {
    if (phase === "success" && submitted.current) {
      submitted.current = false;
      successRef.current?.focus();
    }
  }, [phase]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const handle = cleanHandle(String(data.get("handle") ?? ""));

    const next: FieldErrors = {};
    if (!EMAIL.test(email)) next.email = email ? "That email doesn’t look right. Check it and try again." : "Enter your email.";
    if (!HANDLE.test(handle)) next.handle = handle ? "X handles are letters, numbers and underscores, up to 15." : "Enter your X handle.";
    setFieldErrors(next);
    if (next.email || next.handle) {
      setPhase("form");
      (next.email ? emailRef : handleRef).current?.focus();
      return;
    }

    pending.current = true;
    setPhase("loading");
    setError("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          handle,
          hp_field_7: String(data.get("hp_field_7") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !payload || payload.ok !== true) {
        setPhase("error");
        setError(typeof payload?.error === "string" ? payload.error : "I couldn’t confirm the signup yet. Please try again in a moment.");
        return;
      }
      try {
        sessionStorage.setItem(UNLOCKED, "1");
      } catch {
        /* the success state still shows in this view */
      }
      submitted.current = true;
      setPhase("success");
      window.dispatchEvent(new Event("adskill:unlocked"));
      form.reset();
    } catch {
      setPhase("error");
      setError("I couldn’t confirm the signup yet. Please try again in a moment.");
    } finally {
      pending.current = false;
    }
  }

  async function copySkill() {
    try {
      const text = await fetch("/dtc-ad-creative-engine/SKILL.md").then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.text();
      });
      await navigator.clipboard.writeText(text);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  }

  if (phase === "success") {
    return (
      <div className="success" role="status" id={id + "-success"} ref={successRef} tabIndex={-1} aria-labelledby={id + "-success-lead"}>
        <p className="success-lead" id={id + "-success-lead"}>
          It’s yours.
        </p>
        <p>Save it as a new skill in <MobyLink>Moby by Triple Whale</MobyLink>, then say: make ads for your brand.</p>
        <div className="success-actions">
          <a className="button" href="/dtc-ad-creative-engine/SKILL.md" download="SKILL.md">
            Download SKILL.md
          </a>
          <button className="button button-quiet" type="button" onClick={copySkill}>
            {copied === "copied" ? "Copied" : "Copy the skill"}
          </button>
        </div>
        {copied === "failed" ? <p className="form-error">Clipboard blocked. Use the download, then paste the file.</p> : null}
        <p className="cal">
          <a href={WEBINAR_GOOGLE} target="_blank" rel="noopener noreferrer">
            Add to Google Calendar
          </a>
          <a href={WEBINAR_ICS} download="triple-whale-webinar.ics">
            Add to your calendar
          </a>
        </p>
      </div>
    );
  }

  return (
    <form className={compact ? "gate gate-compact" : "gate"} onSubmit={onSubmit} aria-label="Get the skill" aria-busy={phase === "loading"} noValidate>
      <div className="fields">
        <div>
          <label htmlFor={emailId}>Email</label>
          <input
            ref={emailRef}
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            placeholder="you@company.com"
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? emailErrorId : noteId}
            onInput={() => fieldErrors.email && setFieldErrors((f) => ({ ...f, email: undefined }))}
          />
          {fieldErrors.email ? (
            <p id={emailErrorId} className="field-error">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor={handleId}>X handle</label>
          <input
            ref={handleRef}
            id={handleId}
            name="handle"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            required
            maxLength={16}
            spellCheck={false}
            placeholder="@you"
            aria-invalid={fieldErrors.handle ? true : undefined}
            aria-describedby={fieldErrors.handle ? handleErrorId : undefined}
            onInput={() => fieldErrors.handle && setFieldErrors((f) => ({ ...f, handle: undefined }))}
          />
          {fieldErrors.handle ? (
            <p id={handleErrorId} className="field-error">
              {fieldErrors.handle}
            </p>
          ) : null}
        </div>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={trapId}>Leave this empty</label>
        <input id={trapId} name="hp_field_7" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <button className="button" type="submit" disabled={phase === "loading"} data-cta="send">
        {phase === "loading" ? "Sending" : "Get the skill"}
      </button>
      <p id={noteId} className="privacy">
        Free. You’ll also get Limited Supply, my Sunday letter. Unsubscribe whenever.
      </p>
      {phase === "error" ? (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
