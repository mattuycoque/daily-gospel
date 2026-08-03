"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { RefreshButton } from "./RefreshButton";
import { NotificationSection } from "./NotificationSection";
import { AddToHomeScreenSection } from "./AddToHomeScreenSection";

const LIVE_FEATURES = [
  "Daily Mass readings (USCCB) — First Reading, Psalm, Gospel",
  "Gospel commentary from evangeli.net, Catholic Daily Reflections & Lumen Impulse",
  "A word from St. Josemaria Escriva, plus a daily point from The Way",
  "Feast day & liturgical calendar (Universal + Opus Dei)",
  "Date navigation (yesterday through +5 days)",
  "Light/Dark theme toggle",
  "Installable, offline-ready PWA",
];

function subscribeNoop() {
  return () => {};
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  // The overlay is portaled to <body>, which only exists on the client.
  const canPortal = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-surface active:scale-95"
      >
        <MenuIcon className="h-4 w-4" />
      </button>

      {open &&
        canPortal &&
        createPortal(
          // Rendered via a portal to <body>: the header uses backdrop-blur,
          // which (like filter) creates a containing block for `fixed`
          // descendants — keeping this overlay inside it would clip it to
          // the header's own box instead of the full viewport.
          <div className="fixed inset-0 z-50 flex justify-end">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <div className="relative flex h-dvh w-[82%] max-w-xs flex-col overflow-y-auto bg-background px-5 py-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Menu</h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-surface active:scale-95"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6">
                <RefreshButton />
              </div>

              <NotificationSection />
              <AddToHomeScreenSection />

              <MenuSection title="Live now" items={LIVE_FEATURES} bullet="check" />

              <div className="mt-6 border-t border-border pt-6">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Prayer for our family
                </p>
                <Link
                  href="/family-prayer"
                  onClick={() => setOpen(false)}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface active:scale-95"
                >
                  <LockIcon className="h-4 w-4" />
                  Open
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function MenuSection({
  title,
  items,
  bullet,
}: {
  title: string;
  items: string[];
  bullet: "check" | "dot";
}) {
  return (
    <div className="mt-6 border-t border-border pt-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2 text-sm leading-snug text-foreground/90"
          >
            <span className="mt-0.5 text-muted" aria-hidden="true">
              {bullet === "check" ? "✓" : "•"}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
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

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="M6 6l12 12M18 6L6 18"
      />
    </svg>
  );
}
