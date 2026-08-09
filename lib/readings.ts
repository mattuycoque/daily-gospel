import { fetchUsccbPage } from "./usccb";
import { attachVerseText, UNAVAILABLE_TEXT } from "./bible";
import { fetchBackupReadings } from "./backupReadings";
import type { DailyReadings, ReadingWithText } from "./types";

/**
 * bible-api.com can fail for an individual reading (most often the
 * Responsorial Psalm, whose NAB/WEB verse numbering sometimes doesn't line
 * up) even when the USCCB citation page itself loaded fine. Rather than
 * showing "unavailable" for just that reading, fill it in from evangeli.net
 * (already used as the whole-page backup source below).
 */
async function fillUnavailableFromBackup(
  readings: ReadingWithText[],
  dateIso: string
): Promise<ReadingWithText[]> {
  if (!readings.some((reading) => reading.text === UNAVAILABLE_TEXT)) {
    return readings;
  }

  const backup = await fetchBackupReadings(dateIso);
  if (!backup) return readings;

  const backupByKind = new Map(backup.readings.map((reading) => [reading.kind, reading]));
  return readings.map((reading) => {
    if (reading.text !== UNAVAILABLE_TEXT) return reading;
    const match = backupByKind.get(reading.kind);
    return match ? { ...reading, text: match.text } : reading;
  });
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
