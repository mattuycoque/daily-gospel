import { fromIsoDate } from "../dates";
import type { WayPoint } from "../types";

const CAMINHO_DATA_URL =
  "https://raw.githubusercontent.com/ElderFausto/caminho-api/master/caminho.json";
const TOTAL_POINTS = 999;

interface CaminhoPoint {
  numero: number;
}

/** Whole calendar days since a fixed epoch, used for a stable day-to-day rotation. */
function daysSinceEpoch(dateIso: string): number {
  return Math.floor(fromIsoDate(dateIso).getTime() / 86_400_000);
}

/**
 * caminho-api (github.com/ElderFausto/caminho-api) has no public hosted
 * server — only its pre-scraped `caminho.json` data file is reachable, and
 * its text is Portuguese-only. Rather than machine-translate a devotional
 * text and risk misrepresenting it, we use it purely as a source of valid
 * point numbers (1-999) and link out to the official English page on
 * escriva.org for that point, rotating daily to surface more of "The Way"
 * than our small curated local quote set covers.
 */
export async function getDailyWayPoint(dateIso: string): Promise<WayPoint | null> {
  try {
    const response = await fetch(CAMINHO_DATA_URL, {
      next: { revalidate: 604_800, tags: ["caminho"] },
    });
    if (!response.ok) return null;

    const points = (await response.json()) as CaminhoPoint[];
    if (!Array.isArray(points) || points.length === 0) return null;

    const index = daysSinceEpoch(dateIso) % TOTAL_POINTS;
    const number = points[index]?.numero ?? index + 1;

    return { number, url: `https://escriva.org/en/camino/${number}/` };
  } catch {
    return null;
  }
}
