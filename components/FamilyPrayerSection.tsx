"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "checking" | "unlocked" | "error";

/**
 * Password-gated reader for a private family prayer. Content is fetched
 * from the server only after the password is verified server-side — it's
 * never present in the page/bundle beforehand.
 */
export function FamilyPrayerSection() {
  const [expanded, setExpanded] = useState(false);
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

  function reset() {
    setExpanded(false);
    setStatus("idle");
    setPassword("");
    setContent(null);
  }

  return (
    <div className="mt-6 border-t border-border pt-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Prayer for our family
      </p>

      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface active:scale-95"
        >
          <LockIcon className="h-4 w-4" />
          Open
        </button>
      )}

      {expanded && status !== "unlocked" && (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
          <label className="text-xs text-muted" htmlFor="family-prayer-password">
            Enter password to view
          </label>
          <input
            id="family-prayer-password"
            type="password"
            autoComplete="off"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground"
          />
          {status === "error" && (
            <p className="text-xs text-red-500">Incorrect password.</p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={status === "checking" || !password}
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 active:scale-95"
            >
              {status === "checking" ? "Checking…" : "Unlock"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-full px-4 py-2 text-sm text-muted hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {status === "unlocked" && content && (
        <div className="mt-3">
          <div className="max-h-64 overflow-y-auto rounded-lg border border-border bg-surface p-3 text-sm leading-relaxed text-foreground/90">
            {content.split(/\n{2,}/).map((paragraph, index) => (
              <p key={index} className={index > 0 ? "mt-3" : undefined}>
                {paragraph.trim()}
              </p>
            ))}
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-3 text-xs text-muted underline underline-offset-2 hover:text-foreground"
          >
            Lock again
          </button>
        </div>
      )}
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
