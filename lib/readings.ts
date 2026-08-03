import { fetchUsccbPage } from "./usccb";
import { attachVerseText } from "./bible";
import { fetchBackupReadings } from "./backupReadings";
import type { DailyReadings } from "./types";

export async function getDailyReadings(dateIso: string): Promise<DailyReadings> {
  try {
    const page = await fetchUsccbPage(dateIso);
    const readings = await attachVerseText(page.citations);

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
