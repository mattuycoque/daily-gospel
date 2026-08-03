"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Status = "idle" | "loading" | "done" | "error";

/** Forces a fresh fetch of readings/commentary for every visible day. */
export function RefreshButton() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");

  async function handleRefresh() {
    setStatus("loading");
    try {
      const response = await fetch("/api/refresh", { method: "POST" });
      if (!response.ok) throw new Error("refresh failed");
      router.refresh();
      setStatus("done");
    } catch {
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 2000);
    }
  }

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={status === "loading"}
      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-50 active:scale-95"
    >
      <RefreshIcon className={`h-4 w-4 ${status === "loading" ? "animate-spin" : ""}`} />
      {status === "loading"
        ? "Refreshing\u2026"
        : status === "done"
          ? "Refreshed!"
          : status === "error"
            ? "Failed \u2014 try again"
            : "Refresh content"}
    </button>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 12a8.5 8.5 0 0 1 14.5-6M20.5 12a8.5 8.5 0 0 1-14.5 6M18 3v4h-4M6 21v-4h4"
      />
    </svg>
  );
}
