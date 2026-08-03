"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "checking" | "unlocked" | "error";

/**
 * Full-page password-gated reader for a private family prayer. Content is
 * fetched from the server only after the password is verified
 * server-side — it's never present in the page/bundle beforehand.
 */
export function FamilyPrayerReader() {
  const [status, setStatus] = useState<Status>("idle");
  const [password, setPassword] = useState("");
  const [content, setContent] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("checking");
    try {
      const response = await fetch("/api/family-prayer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const data = (await response.json()) as { content: string };
      setContent(data.content);
      setStatus("unlocked");
    } catch {
      setStatus("error");
    }
  }

  function lock() {
    setStatus("idle");
    setPassword("");
    setContent(null);
  }

  if (status === "unlocked" && content) {
    return (
      <div className="flex flex-1 flex-col px-4 py-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-border px-5 py-6">
          {content.split(/\n{2,}/).map((paragraph, index) => (
            <p
              key={index}
              className={`text-[0.95rem] leading-relaxed text-foreground/90 ${
                index === 0 ? "text-lg font-semibold leading-snug text-foreground" : ""
              }`}
            >
              {paragraph.trim()}
            </p>
          ))}
        </div>
        <button
          type="button"
          onClick={lock}
          className="mt-4 self-start text-sm text-muted underline underline-offset-2 hover:text-foreground"
        >
          Lock again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <LockIcon className="h-7 w-7 text-muted" />
      <p className="text-sm text-muted">Enter the password to view this prayer.</p>
      <form onSubmit={handleSubmit} className="flex w-full max-w-xs flex-col gap-2">
        <input
          type="password"
          autoComplete="off"
          autoFocus
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (status === "error") setStatus("idle");
          }}
          className="rounded-lg border border-border bg-background px-3 py-2 text-center text-sm text-foreground outline-none focus:border-foreground"
        />
        {status === "error" && (
          <p className="text-xs text-red-500">Incorrect password.</p>
        )}
        <button
          type="submit"
          disabled={status === "checking" || !password}
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 active:scale-95"
        >
          {status === "checking" ? "Checking…" : "Unlock"}
        </button>
      </form>
    </div>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M8 11V7a4 4 0 0 1 8 0v4"
      />
    </svg>
  );
}
