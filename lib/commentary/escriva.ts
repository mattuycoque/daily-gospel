import quotes from "@/data/escriva-quotes.json";
import type { Commentary, EscrivaQuote } from "../types";
import { getDailyWayPoint } from "./caminho";

const dataset = quotes as EscrivaQuote[];

/**
 * Day-of-year (0-based, resets every Jan 1), so a given calendar date
 * always maps to the same index across years — a stable per-day-of-year
 * rotation rather than one that drifts with an absolute epoch count.
 */
function dayOfYear(dateIso: string): number {
  const [year, month, day] = dateIso.split("-").map(Number);
  const startOfYear = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - startOfYear) / 86_400_000);
}

/**
 * Picks the day's Escriva quote via a fixed round-robin over the *entire*
 * dataset keyed by day-of-year, so every quote is used once before any of
 * them repeats (instead of narrowing to a handful of "best theme match"
 * candidates first, which could otherwise repeat the same quote every
 * couple of days). NOTE: true no-repeat across all 365 calendar days
 * requires a dataset of at least 365 entries — with fewer, the rotation
 * still never repeats until the whole set has been shown, but that full
 * cycle (currently dataset.length days) then restarts within the year.
 * The paired "Way" point below (real data, up to 999 distinct numbers)
 * still makes the combined card different every day of the year even
 * while the quote text itself cycles.
 */
export function getCommentary(dateIso: string): Commentary {
  const index = dayOfYear(dateIso) % dataset.length;
  return { quote: dataset[index] };
}

/**
 * Same as `getCommentary`, additionally enriched with a daily rotating point
 * from "The Way" (backed by caminho-api's point-number data) for readers who
 * want to explore beyond the curated local quote set.
 */
export async function getEnrichedCommentary(dateIso: string): Promise<Commentary> {
  const [commentary, wayPoint] = await Promise.all([
    getCommentary(dateIso),
    getDailyWayPoint(dateIso),
  ]);
  return { ...commentary, wayPoint };
}
