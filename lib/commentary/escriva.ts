import quotes from "@/data/escriva-quotes.json";
import type { Commentary, EscrivaQuote } from "../types";

const OPUS_DEI_GOSPEL_COMMENTARY_URL =
  "https://opusdei.org/en/section/gospel-commentary/";

const dataset = quotes as EscrivaQuote[];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function scoreQuote(quote: EscrivaQuote, gospelText: string): number {
  const haystack = gospelText.toLowerCase();
  return quote.themes.reduce(
    (score, theme) => (haystack.includes(theme.toLowerCase()) ? score + 1 : score),
    0
  );
}

/**
 * Picks the Escriva quote whose themes best match the day's Gospel text,
 * falling back to a deterministic (stable per-date) rotation when no theme matches.
 */
export function getCommentary(dateIso: string, gospelText: string): Commentary {
  const scored = dataset.map((quote) => ({
    quote,
    score: scoreQuote(quote, gospelText),
  }));

  const bestScore = Math.max(...scored.map((entry) => entry.score));
  const candidates =
    bestScore > 0 ? scored.filter((entry) => entry.score === bestScore) : scored;

  const index = hashString(dateIso) % candidates.length;

  return {
    quote: candidates[index].quote,
    moreUrl: OPUS_DEI_GOSPEL_COMMENTARY_URL,
  };
}
