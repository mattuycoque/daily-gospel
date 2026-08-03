import type { DailyReadings, ReadingWithText } from "@/lib/types";

const LABELS: Record<string, string> = {
  reading1: "First Reading",
  psalm: "Responsorial Psalm",
  reading2: "Second Reading",
  alleluia: "Gospel Acclamation",
  gospel: "Gospel",
};

export function ReadingsView({ readings }: { readings: DailyReadings }) {
  const byKind = Object.fromEntries(
    readings.readings.map((reading) => [reading.kind, reading])
  ) as Partial<Record<ReadingWithText["kind"], ReadingWithText>>;

  const collapsible = [byKind.reading1, byKind.psalm, byKind.reading2].filter(
    (r): r is ReadingWithText => Boolean(r)
  );

  return (
    <section className="flex flex-col gap-6 px-4 py-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {readings.lectionary ? `Lectionary ${readings.lectionary}` : "Today's Mass"}
        </p>
        <h1 className="mt-1 text-xl font-semibold leading-snug">
          {readings.liturgicalDay}
        </h1>
      </header>

      {collapsible.length > 0 && (
        <div className="flex flex-col divide-y divide-border rounded-2xl border border-border">
          {collapsible.map((reading) => (
            <details key={reading.kind} className="group px-4 py-3 open:pb-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-1 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-sm font-medium">
                    {LABELS[reading.kind]}
                  </span>
                  <span className="block text-xs text-muted">{reading.citation}</span>
                </span>
                <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed text-foreground/90">
                {reading.text}
              </p>
            </details>
          ))}
        </div>
      )}

      {byKind.alleluia && (
        <p className="text-center text-sm italic text-muted">
          {byKind.alleluia.text}
        </p>
      )}

      {byKind.gospel && (
        <article className="rounded-2xl border border-border bg-surface px-5 py-6">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {LABELS.gospel}
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {byKind.gospel.citation}
          </p>
          <p className="mt-4 whitespace-pre-line text-[1.05rem] leading-relaxed">
            {byKind.gospel.text}
          </p>
        </article>
      )}

      <p className="text-center text-xs text-muted">
        Readings from the Roman Lectionary (
        <a
          href={readings.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          citations via USCCB
        </a>
        ) · text: World English Bible (public domain)
      </p>
    </section>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9l6 6 6-6"
      />
    </svg>
  );
}
