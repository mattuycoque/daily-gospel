import { fetchUsccbPage } from "./usccb";
import { attachVerseText, UNAVAILABLE_TEXT } from "./bible";
import { fetchBackupReadings } from "./backupReadings";
import type { DailyReadings, ReadingKind, ReadingWithText } from "./types";

// Present on every lectionary day, regardless of season/feast; Second
// Reading is Sunday/solemnity-only so it's intentionally excluded.
const ALWAYS_EXPECTED_KINDS: ReadingKind[] = ["reading1", "psalm", "gospel"];

/**
 * bible-api.com can fail for an individual reading (most often the
 * Responsorial Psalm, whose NAB/WEB verse numbering sometimes doesn't line
 * up) even when the USCCB citation page itself loaded fine, and USCCB's own
 * anti-bot protection can occasionally return a page missing one of its
 * usual sections entirely. Rather than showing "unavailable" (or silently
 * dropping the reading) fill it in from evangeli.net (already used as the
 * whole-page backup source below).
 */
async function fillUnavailableFromBackup(
  readings: ReadingWithText[],
  dateIso: string
): Promise<ReadingWithText[]> {
  const presentKinds = new Set(readings.map((reading) => reading.kind));
  const hasUnavailableText = readings.some((reading) => reading.text === UNAVAILABLE_TEXT);
  const missingExpectedKind = ALWAYS_EXPECTED_KINDS.some((kind) => !presentKinds.has(kind));
  const missingPsalmResponse = readings.some(
    (reading) => reading.kind === "psalm" && !reading.response
  );

  if (!hasUnavailableText && !missingExpectedKind && !missingPsalmResponse) {
    return readings;
  }

  const backup = await fetchBackupReadings(dateIso);
  if (!backup) return readings;

  const backupByKind = new Map(backup.readings.map((reading) => [reading.kind, reading]));

  const patched = readings.map((reading) => {
    const match = backupByKind.get(reading.kind);
    if (reading.text === UNAVAILABLE_TEXT) {
      return match ? { ...reading, text: match.text, response: reading.response ?? match.response } : reading;
    }
    if (reading.kind === "psalm" && !reading.response && match?.response) {
      return { ...reading, response: match.response };
    }
    return reading;
  });

  // Backfill any reading kind USCCB's page didn't surface at all (e.g. a
  // bot-protection interstitial that dropped a section) from the backup.
  for (const kind of ALWAYS_EXPECTED_KINDS) {
    if (presentKinds.has(kind)) continue;
    const match = backupByKind.get(kind);
    if (match) patched.push(match);
  }

  return patched;
}

export async function getDailyReadings(dateIso: string): Promise<DailyReadings> {
  try {
    const page = await fetchUsccbPage(dateIso);
    const readings = await fillUnavailableFromBackup(
      await attachVerseText(page.citations),
      dateIso
    );

    return {
      date: dateIso,
      liturgicalDay: page.liturgicalDay,
      lectionary: page.lectionary,
      readings,
      sourceUrl: page.sourceUrl,
      source: "primary",
    };
  } catch (primaryError) {
    // USCCB is unreachable/unparseable — fall back to evangeli.net rather
    // than surfacing an error page.
    console.error(`[readings] primary source failed for ${dateIso}:`, primaryError);
    const backup = await fetchBackupReadings(dateIso);
    if (backup) return backup;
    throw primaryError;
  }
}
