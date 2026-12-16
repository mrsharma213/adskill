"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WEBINAR_GOOGLE, WEBINAR_ICS } from "@/lib/webinar";

const UNLOCKED = "adskill.unlocked";

type Phase = "form" | "loading" | "success" | "error";

export function SkillGate({ id }: { id: string }) {
  const reactId = useId();
  const emailId = `${id}-email`;
  const handleId = `${id}-handle`;
  const errorId = `${id}-error`;
  const noteId = `${id}-note`;
  const pending = useRef(false);
  const [phase, setPhase] = useState<Phase>("form");
  const [error, setError] = useState("");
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

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    pending.current = true;
    setPhase("loading");
    setError("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          handle: String(data.get("handle") ?? ""),
          company: String(data.get("company") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !payload || payload.ok !== true) {
        setPhase("error");
        setError(typeof payload?.error === "string" ? payload.error : "I could not confirm the signup yet. Please try again in a moment.");
        return;
      }
      try {
        sessionStorage.setItem(UNLOCKED, "1");
      } catch {
        /* the success state still shows in this view */
      }
      setPhase("success");
      window.dispatchEvent(new Event("adskill:unlocked"));
      form.reset();
    } catch {
      setPhase("error");
      setError("I could not confirm the signup yet. Please try again in a moment.");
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
      <div className="success" role="status" id={`${id}-success`}>
        <p className="success-lead">It is yours.</p>
        <p>Save it as a new skill in Grok Bot, then ask: make ads for your brand using DTC ad creative engine.</p>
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
    <form className="gate" onSubmit={onSubmit} aria-label="Get the skill" aria-busy={phase === "loading"} noValidate={false}>
      <div className="fields">
        <div>
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            placeholder="you@company.com"
            aria-describedby={`${noteId}${phase === "error" ? ` ${errorId}` : ""}`}
          />
        </div>
        <div>
          <label htmlFor={handleId}>X handle</label>
          <input
            id={handleId}
            name="handle"
            type="text"
            autoComplete="off"
            required
            maxLength={16}
            spellCheck={false}
            placeholder="@you"
            aria-describedby={phase === "error" ? errorId : undefined}
          />
        </div>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${reactId}-company`}>Company website</label>
        <input id={`${reactId}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <button className="button" type="submit" disabled={phase === "loading"} data-cta="send">
        {phase === "loading" ? "Sending" : "Send me the skill"}
      </button>
      <p id={noteId} className="privacy">
        Free. You&apos;ll also get my Sunday newsletter. Unsubscribe anytime.
      </p>
      {phase === "error" ? (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
