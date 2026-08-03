import opusDeiFeasts from "@/data/opus-dei-feasts.json";
import type { IsoDate } from "./dates";

export interface FeastInfo {
  rank: string;
  name: string;
}

const RANK_PATTERN = /^(Solemnity|Feast|Memorial|Optional Memorial) of (.+)$/i;

/**
 * USCCB's liturgical day title already replaces the plain "weekday in
 * Ordinary Time" phrasing with the feast/memorial/solemnity name when one
 * falls on that date, e.g. "Memorial of Saint John Vianney, Priest". This
 * pulls that rank + name apart so the UI can call it out distinctly.
 */
export function parseUniversalFeast(liturgicalDay: string): FeastInfo | null {
  const match = liturgicalDay.match(RANK_PATTERN);
  if (!match) return null;
  return { rank: match[1], name: match[2].trim() };
}

interface OpusDeiFeastEntry extends FeastInfo {
  monthDay: string;
}

const opusDeiByMonthDay = new Map(
  (opusDeiFeasts as OpusDeiFeastEntry[]).map((entry) => [
    entry.monthDay,
    { rank: entry.rank, name: entry.name },
  ])
);

/** Opus Dei's particular calendar isn't part of USCCB's universal calendar. */
export function getOpusDeiFeast(dateIso: IsoDate): FeastInfo | null {
  const monthDay = dateIso.slice(5);
  return opusDeiByMonthDay.get(monthDay) ?? null;
}
