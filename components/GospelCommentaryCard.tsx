import type { OnlineCommentary } from "@/lib/types";

/**
 * Sourced live from global English Catholic daily-reflection sites (see
 * lib/commentary/gospelCommentary.ts for the fallback chain), refreshed daily.
 */
export function GospelCommentaryCard({
  commentary,
}: {
  commentary: OnlineCommentary | null;
}) {
  if (!commentary) {
    return (
      <section className="mx-4 mb-8 rounded-2xl border border-border px-5 py-6">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Gospel Commentary
        </p>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-foreground/90">
          No reflection is available for this date right now — please check back later.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-4 mb-8 rounded-2xl border border-border px-5 py-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Gospel Commentary
      </p>
      {commentary.title && (
        <p className="mt-3 text-sm font-semibold leading-snug">{commentary.title}</p>
      )}
      <p className="mt-2 text-[0.95rem] leading-relaxed text-foreground/90">{commentary.excerpt}</p>
      <p className="mt-3 text-xs text-muted">Source: {commentary.sourceName}</p>
      <a
        href={commentary.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-block text-sm underline underline-offset-2 hover:text-foreground"
      >
        Read the full reflection
      </a>
    </section>
  );
}
