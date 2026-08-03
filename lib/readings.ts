import { fetchUsccbPage } from "./usccb";
import { attachVerseText } from "./bible";
import type { DailyReadings } from "./types";

export async function getDailyReadings(dateIso: string): Promise<DailyReadings> {
  const page = await fetchUsccbPage(dateIso);
  const readings = await attachVerseText(page.citations);

  return {
    date: dateIso,
    liturgicalDay: page.liturgicalDay,
    lectionary: page.lectionary,
    readings,
    sourceUrl: page.sourceUrl,
  };
}
