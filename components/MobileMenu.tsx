"use client";

import { useEffect, useState } from "react";

const LIVE_FEATURES = [
  "Daily Mass readings (USCCB) — First Reading, Psalm, Gospel",
  "Gospel commentary from Opus Dei, Catholic Daily Reflections & Lumen Impulse",
  "A word from St. Josemaria Escriva, plus a daily point from The Way",
  "Feast day & liturgical calendar (Universal + Opus Dei)",
  "±5 day date navigation",
  "Light/Dark theme toggle",
  "Installable, offline-ready PWA",
];

const ROADMAP_FEATURES = [
  "Liturgy of the Hours",
  "Saint of the Day",
  "Catholic prayer library",
  "Catechism lookup",
  "Rosary companion",
  "Multilingual readings",
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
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

      {open && (
        <div className="fixed inset-0 z-20 flex justify-end">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative flex h-full w-[82%] max-w-xs flex-col overflow-y-auto bg-background px-5 py-6 pt-[max(1.5rem,env(safe-area-inset-top))] shadow-xl">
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

            <MenuSection title="Live now" items={LIVE_FEATURES} bullet="check" />
            <MenuSection title="On the roadmap" items={ROADMAP_FEATURES} bullet="dot" />
          </div>
        </div>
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
    <div className="mt-6">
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
