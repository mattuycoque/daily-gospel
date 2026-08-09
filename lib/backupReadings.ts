import * as cheerio from "cheerio";
import type { DailyReadings, ReadingKind, ReadingWithText } from "./types";

const EVANGELI_BASE = "https://evangeli.net/gospel/day";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/** Splits evangeli.net's "Label (Citation): Text" format into its parts. */
function parseLabeled(raw: string): { citation: string; text: string } | null {
  const match = raw.match(/\(([^)]+)\):\s*([\s\S]*)$/);
  if (!match) return null;
  const text = match[2].trim();
  if (!text) return null;
  return { citation: match[1].trim(), text };
}

function reading(kind: ReadingKind, label: string, raw: string): ReadingWithText | null {
  const parsed = parseLabeled(raw);
  return parsed ? { kind, label, citation: parsed.citation, text: parsed.text } : null;
}

/**
 * Backup reading source used only when USCCB is unreachable. evangeli.net
 * publishes the same lectionary citations and full text on a dated page
 * (already used as a Gospel commentary source elsewhere in this app), so
 * it doubles as a resilient fallback for the readings themselves.
 */
export async function fetchBackupReadings(dateIso: string): Promise<DailyReadings | null> {
  try {
    const url = `${EVANGELI_BASE}/${dateIso}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 86_400, tags: ["readings"] },
    });
    if (!response.ok) return null;

    const html = await response.text();
    const $ = cheerio.load(html);
    const text = (selector: string) => $(selector).text().replace(/\s+/g, " ").trim();

    const readings: ReadingWithText[] = [];

    const reading1 = reading("reading1", "First Reading", text(".first_reading"));
    if (reading1) readings.push(reading1);

    const psalmNumber = text(".salm_verscicle").replace(/\D/g, "");
    const psalmVerses = text(".salm_text");
    if (psalmVerses) {
      // Strip evangeli.net's own "R/." refrain marker — the app renders its
      // own quote styling around the response text.
      const response = text(".salm_response").replace(/^[R℟][./]*\s*/i, "").trim();
      readings.push({
        kind: "psalm",
        label: "Responsorial Psalm",
        citation: psalmNumber ? `Psalm ${psalmNumber}` : "Responsorial Psalm",
        text: psalmVerses,
        response: response || undefined,
      });
    }

    const reading2 = reading("reading2", "Second Reading", text(".second_reading"));
    if (reading2) readings.push(reading2);

    const alleluia = reading("alleluia", "Gospel Acclamation", text(".reading_verscicle"));
    if (alleluia) readings.push(alleluia);

    const gospel = reading("gospel", "Gospel", text(".evangeli_text"));
    if (gospel) readings.push(gospel);

    if (!gospel) return null;

    return {
      date: dateIso,
      liturgicalDay: text(".current_day"),
      lectionary: null,
      readings,
      sourceUrl: url,
      source: "backup",
    };
  } catch {
    return null;
  }
}
