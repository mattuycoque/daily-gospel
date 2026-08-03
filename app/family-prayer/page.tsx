import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FamilyPrayerReader } from "@/components/FamilyPrayerReader";

export default function FamilyPrayerPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 px-4 py-3 backdrop-blur pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            aria-label="Back"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface active:scale-95"
          >
            <BackIcon className="h-4 w-4" />
          </Link>
          <h1 className="text-base font-semibold tracking-tight">Prayer for our Family</h1>
        </div>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col pb-[max(1rem,env(safe-area-inset-bottom))]">
        <FamilyPrayerReader />
      </main>
    </div>
  );
}

function BackIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 5l-7 7 7 7"
      />
    </svg>
  );
}
