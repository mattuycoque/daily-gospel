"use client";

import { useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addDays, formatDisplayDate, isWithinWindow, toIsoDate } from "@/lib/dates";

function subscribeNoop() {
  return () => {};
}

export function DateNav({
  date,
  todayIso: serverTodayIso,
}: {
  date: string;
  todayIso: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // The server computes "today" in its own timezone; recompute it from the
  // browser's clock once mounted so nav/highlighting matches the user's actual day.
  const todayIso = useSyncExternalStore(
    subscribeNoop,
    () => toIsoDate(new Date()),
    () => serverTodayIso
  );

  const prevDate = addDays(date, -1);
  const nextDate = addDays(date, 1);
  const canGoPrev = isWithinWindow(prevDate, todayIso);
  const canGoNext = isWithinWindow(nextDate, todayIso);
  const isToday = date === todayIso;

  function go(target: string) {
    startTransition(() => {
      router.push(`/reading/${target}`);
    });
  }

  return (
    <nav
      aria-label="Choose a date"
      className="flex items-center justify-between gap-2 border-b border-border px-4 py-3"
    >
      <button
        type="button"
        onClick={() => go(prevDate)}
        disabled={!canGoPrev || isPending}
        aria-label="Previous day"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface disabled:opacity-30 disabled:hover:bg-transparent active:scale-95"
      >
        <ChevronIcon direction="left" />
      </button>

      <div
        className={`flex-1 text-center transition-opacity duration-150 ${
          isPending ? "opacity-40" : "opacity-100"
        }`}
      >
        <p className="text-sm font-medium leading-tight">{formatDisplayDate(date)}</p>
        {!isToday && (
          <button
            type="button"
            onClick={() => go(todayIso)}
            className="mt-0.5 text-xs text-muted underline underline-offset-2 hover:text-foreground"
          >
            Back to today
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => go(nextDate)}
        disabled={!canGoNext || isPending}
        aria-label="Next day"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface disabled:opacity-30 disabled:hover:bg-transparent active:scale-95"
      >
        <ChevronIcon direction="right" />
      </button>
    </nav>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
      />
    </svg>
  );
}
