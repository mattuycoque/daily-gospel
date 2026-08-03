import type { Commentary } from "@/lib/types";

export function CommentaryCard({ commentary }: { commentary: Commentary }) {
  return (
    <section className="mx-4 mb-8 rounded-2xl border border-border px-5 py-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        A word from St. Josemaria Escriva
      </p>
      <blockquote className="mt-3 text-[0.95rem] leading-relaxed text-foreground/90">
        &ldquo;{commentary.quote.text}&rdquo;
      </blockquote>
      <p className="mt-3 text-sm text-muted">— {commentary.quote.work}</p>
      {commentary.wayPoint && (
        <a
          href={commentary.wayPoint.url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block text-sm underline underline-offset-2 hover:text-foreground"
        >
          Also today: Point #{commentary.wayPoint.number} of The Way
        </a>
      )}
    </section>
  );
}
