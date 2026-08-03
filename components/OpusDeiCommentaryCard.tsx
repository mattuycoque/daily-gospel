import type { OnlineCommentary } from "@/lib/types";

const OPUS_DEI_GOSPEL_COMMENTARY_URL = "https://opusdei.org/en/section/gospel-commentary/";

/**
 * opusdei.org blocks automated requests (bot protection returns 403 on every
 * path), so we fall back to a credible, scrapeable Catholic source for the
 * embedded excerpt and always link out to Opus Dei's own page as well.
 */
export function OpusDeiCommentaryCard({
  commentary,
}: {
  commentary: OnlineCommentary | null;
}) {
  return (
    <section className="mx-4 mb-8 rounded-2xl border border-border px-5 py-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Gospel Commentary
      </p>
      {commentary ? (
        <>
          {commentary.title && (
            <p className="mt-3 text-sm font-semibold leading-snug">{commentary.title}</p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">
            {commentary.excerpt}
          </p>
          <p className="mt-3 text-xs text-muted">Source: {commentary.sourceName}</p>
          <a
            href={commentary.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm underline underline-offset-2 hover:text-foreground"
          >
            Read the full reflection
          </a>
        </>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-foreground/90">
          Opus Dei publishes a short daily commentary on the Gospel readings.
        </p>
      )}
      <a
        href={OPUS_DEI_GOSPEL_COMMENTARY_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-4 block text-sm underline underline-offset-2 hover:text-foreground"
      >
        Read today&apos;s commentary at opusdei.org
      </a>
    </section>
  );
}

