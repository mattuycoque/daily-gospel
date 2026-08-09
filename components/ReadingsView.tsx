import type { DailyReadings, ReadingWithText } from "@/lib/types";
import { getOpusDeiFeast, parseUniversalFeast } from "@/lib/feasts";
import { CollapsibleReading } from "./CollapsibleReading";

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

  const universalFeast = parseUniversalFeast(readings.liturgicalDay);
  const opusDeiFeast = getOpusDeiFeast(readings.date);

  return (
    <section className="flex flex-col gap-6 px-4 py-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {readings.lectionary ? `Lectionary ${readings.lectionary}` : "Today's Mass"}
        </p>
        {universalFeast && (
          <span className="mt-2 inline-block rounded-full bg-surface px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-wide text-muted">
            {universalFeast.rank}
          </span>
        )}
        <h1 className="mt-1 text-xl font-semibold leading-snug">
          {universalFeast ? universalFeast.name : readings.liturgicalDay}
        </h1>
        {opusDeiFeast && (
          <p className="mt-1 text-xs text-muted">
            Opus Dei calendar: {opusDeiFeast.rank} of {opusDeiFeast.name}
          </p>
        )}
        {readings.source === "backup" && (
          <p className="mt-2 text-xs text-muted">
            USCCB is unavailable right now — showing readings from a backup source.
          </p>
        )}
      </header>

      {collapsible.length > 0 && (
        <div className="flex flex-col divide-y divide-border rounded-2xl border border-border">
          {collapsible.map((reading) => (
            <CollapsibleReading
              key={reading.kind}
              label={LABELS[reading.kind]}
              citation={reading.citation}
              text={reading.text}
              response={reading.response}
            />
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
          <p className="mt-4 whitespace-pre-line text-[0.95rem] leading-relaxed text-foreground/90">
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

