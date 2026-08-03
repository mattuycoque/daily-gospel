import type { ReadingCitation, ReadingWithText } from "./types";

const BIBLE_API_BASE = "https://bible-api.com";

/**
 * Normalizes lectionary-style citations (USCCB) into a format bible-api.com accepts:
 * strips verse-letter suffixes (e.g. "49b" -> "49"), picks the first "or" alternative,
 * and normalizes dash characters.
 */
export function normalizeCitation(raw: string): string {
  let citation = raw.trim();
  const orIndex = citation.toLowerCase().indexOf(" or ");
  if (orIndex !== -1) citation = citation.slice(0, orIndex);
  citation = citation.replace(/[\u2012-\u2015\u2010]/g, "-");
  citation = citation.replace(/(\d)[a-z]\b/gi, "$1");
  citation = citation.replace(/\s+/g, " ").trim();
  return citation;
}

interface BibleApiVerse {
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

interface BibleApiResponse {
  reference: string;
  verses: BibleApiVerse[];
  text: string;
  translation_name: string;
}

export async function fetchVerseText(citation: string): Promise<string> {
  const normalized = normalizeCitation(citation);
  const url = `${BIBLE_API_BASE}/${encodeURIComponent(normalized)}?translation=web`;

  // See lib/usccb.ts for why a failed response still gets retried outside
  // the cache instead of just throwing straight away.
  let response = await fetch(url, {
    next: { revalidate: 86_400, tags: ["readings"] },
  });
  if (!response.ok) {
    response = await fetch(url, { cache: "no-store" });
  }
  if (!response.ok) {
    throw new Error(`bible-api.com request failed (${response.status}) for "${normalized}"`);
  }

  const data = (await response.json()) as BibleApiResponse;
  if (!data.text || !data.text.trim()) {
    throw new Error(`bible-api.com returned no text for "${normalized}"`);
  }

  return data.text.trim().replace(/\n{2,}/g, "\n\n");
}

export async function attachVerseText(
  citations: ReadingCitation[]
): Promise<ReadingWithText[]> {
  return Promise.all(
    citations.map(async (citation) => {
      try {
        const text = await fetchVerseText(citation.citation);
        return { ...citation, text };
      } catch {
        return {
          ...citation,
          text: "Reading text unavailable right now. Please try again later.",
        };
      }
    })
  );
}
