/** Rolling window for date navigation: 1 day back, 5 days ahead of today. */

export const DATE_WINDOW_DAYS_PAST = 1;
export const DATE_WINDOW_DAYS_FUTURE = 5;

/** Reference timezone for server-side "today" fallbacks (Vercel functions default to UTC). */
export const APP_TIME_ZONE = "Asia/Manila";

/** YYYY-MM-DD, using local calendar date (no time/timezone component kept). */
export type IsoDate = string;

export function toIsoDate(date: Date): IsoDate {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Today's date in a specific IANA timezone, independent of the server's own
 * clock/timezone setting (Vercel functions run in UTC regardless of the
 * visitor's location).
 */
export function todayIsoInTimeZone(timeZone: string = APP_TIME_ZONE): IsoDate {
  // en-CA locale formats as YYYY-MM-DD directly.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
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
  return diffDays >= -DATE_WINDOW_DAYS_PAST && diffDays <= DATE_WINDOW_DAYS_FUTURE;
}

export function clampToWindow(iso: IsoDate, todayIso: IsoDate): IsoDate {
  const minDate = addDays(todayIso, -DATE_WINDOW_DAYS_PAST);
  const maxDate = addDays(todayIso, DATE_WINDOW_DAYS_FUTURE);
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
