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

/**
 * bible-api.com only accepts a single reference/range per request (e.g.
 * "Psalm 85:9-13"), but lectionary psalm citations list several disjoint
 * verse groups under one chapter (e.g. "Psalm 85:9, 10, 11-12, 13-14").
 * Splits those into one segment per group, reusing the leading "book
 * chapter" prefix for each.
 */
function expandCitationSegments(citation: string): string[] {
  const match = citation.match(/^(.*\d)\s*:\s*(.+)$/);
  if (!match) return [citation];
  const [, reference, verseList] = match;
  if (!verseList.includes(",")) return [citation];
  return verseList.split(",").map((part) => `${reference}:${part.trim()}`);
}

async function fetchSegmentText(segment: string): Promise<string | null> {
  try {
    const url = `${BIBLE_API_BASE}/${encodeURIComponent(segment)}?translation=web`;

    // See lib/usccb.ts for why a failed response still gets retried outside
    // the cache instead of just throwing straight away.
    let response = await fetch(url, {
      next: { revalidate: 86_400, tags: ["readings"] },
    });
    if (!response.ok) {
      response = await fetch(url, { cache: "no-store" });
    }
    if (!response.ok) return null;

    const data = (await response.json()) as BibleApiResponse;
    return data.text?.trim() || null;
  } catch {
    return null;
  }
}

export const UNAVAILABLE_TEXT = "Reading text unavailable right now. Please try again later.";

export async function fetchVerseText(citation: string): Promise<string> {
  const normalized = normalizeCitation(citation);
  const segments = expandCitationSegments(normalized);

  // NAB (USCCB) and WEB (bible-api.com) sometimes number psalm verses
  // differently, so an individual segment (e.g. a trailing "13-14") can
  // 404 even though the citation is valid — skip just that segment rather
  // than failing the whole reading, and only give up if none resolved.
  const texts = await Promise.all(segments.map(fetchSegmentText));
  const combined = texts.filter((text): text is string => Boolean(text)).join("\n\n");

  if (!combined) {
    throw new Error(`bible-api.com returned no text for "${normalized}"`);
  }

  return combined.replace(/\n{3,}/g, "\n\n");
}

/**
 * Resolves the psalm's sung response/refrain to its own verse text (e.g.
 * ref "8bc" of citation "Psalm 85:9, 10, 11-12, 13-14" -> "Psalm 85:8"),
 * in the same public-domain translation as the rest of the reading —
 * rather than reusing USCCB's own licensed refrain wording.
 */
async function fetchResponseText(citation: string, responseRef: string): Promise<string | null> {
  const normalized = normalizeCitation(citation);
  const match = normalized.match(/^(.*\d)\s*:/);
  if (!match) return null;

  const verse = responseRef.replace(/[a-z]+$/i, "").trim();
  if (!verse) return null;

  return fetchSegmentText(`${match[1]}:${verse}`);
}

export async function attachVerseText(
  citations: ReadingCitation[]
): Promise<ReadingWithText[]> {
  return Promise.all(
    citations.map(async (citation) => {
      try {
        const text = await fetchVerseText(citation.citation);
        const response = citation.responseRef
          ? (await fetchResponseText(citation.citation, citation.responseRef)) ?? undefined
          : undefined;
        return { ...citation, text, response };
      } catch {
        return { ...citation, text: UNAVAILABLE_TEXT };
      }
    })
  );
}
