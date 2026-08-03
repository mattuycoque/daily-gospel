import quotes from "@/data/escriva-quotes.json";
import type { Commentary, EscrivaQuote } from "../types";

const dataset = quotes as EscrivaQuote[];

/** Whole calendar days since a fixed epoch, used for a stable day-to-day rotation. */
function daysSinceEpoch(dateIso: string): number {
  const [year, month, day] = dateIso.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

function scoreQuote(quote: EscrivaQuote, gospelText: string): number {
  const haystack = gospelText.toLowerCase();
  return quote.themes.reduce(
    (score, theme) => (haystack.includes(theme.toLowerCase()) ? score + 1 : score),
    0
  );
}

/**
 * Picks the Escriva quote whose themes best match the day's Gospel text. Among
 * equally-relevant candidates, rotates through them round-robin by day count so
 * consecutive days don't repeat a quote until the whole matching set has been used
 * (falls back to a deterministic rotation over the full dataset when no theme matches).
 */
export function getCommentary(dateIso: string, gospelText: string): Commentary {
  const scored = dataset.map((quote) => ({
    quote,
    score: scoreQuote(quote, gospelText),
  }));

  const bestScore = Math.max(...scored.map((entry) => entry.score));
  const candidates =
    bestScore > 0 ? scored.filter((entry) => entry.score === bestScore) : scored;

  const index = daysSinceEpoch(dateIso) % candidates.length;

  return { quote: candidates[index].quote };
}
