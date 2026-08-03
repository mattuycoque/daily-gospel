/** Today ±5 day rolling window logic for date navigation. */

export const DATE_WINDOW_DAYS = 5;

/** YYYY-MM-DD, using local calendar date (no time/timezone component kept). */
export type IsoDate = string;

export function toIsoDate(date: Date): IsoDate {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromIsoDate(iso: IsoDate): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(iso: IsoDate, amount: number): IsoDate {
  const date = fromIsoDate(iso);
  date.setDate(date.getDate() + amount);
  return toIsoDate(date);
}

export function isWithinWindow(iso: IsoDate, todayIso: IsoDate): boolean {
  const diffMs = fromIsoDate(iso).getTime() - fromIsoDate(todayIso).getTime();
  const diffDays = Math.round(diffMs / 86_400_000);
  return diffDays >= -DATE_WINDOW_DAYS && diffDays <= DATE_WINDOW_DAYS;
}

export function clampToWindow(iso: IsoDate, todayIso: IsoDate): IsoDate {
  const minDate = addDays(todayIso, -DATE_WINDOW_DAYS);
  const maxDate = addDays(todayIso, DATE_WINDOW_DAYS);
  if (iso < minDate) return minDate;
  if (iso > maxDate) return maxDate;
  return iso;
}

/** MMDDYY format used by USCCB's daily readings URLs. */
export function toUsccbDateParam(iso: IsoDate): string {
  const [year, month, day] = iso.split("-");
  return `${month}${day}${year.slice(2)}`;
}

export function formatDisplayDate(iso: IsoDate): string {
  return fromIsoDate(iso).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
