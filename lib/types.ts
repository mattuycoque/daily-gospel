export type ReadingKind =
  | "reading1"
  | "psalm"
  | "reading2"
  | "alleluia"
  | "gospel";

export interface ReadingCitation {
  kind: ReadingKind;
  label: string;
  citation: string;
  /** Psalm-only: the verse reference (e.g. "8", "1a") used as the sung response/refrain. */
  responseRef?: string;
}

export interface ReadingWithText extends ReadingCitation {
  text: string;
  /** Psalm-only: the one-line sung response/refrain, shown ahead of the full text. */
  response?: string;
}

export interface DailyReadings {
  date: string;
  liturgicalDay: string;
  lectionary: string | null;
  readings: ReadingWithText[];
  sourceUrl: string;
  /** "backup" when USCCB was unreachable and evangeli.net was used instead. */
  source?: "primary" | "backup";
}

export interface EscrivaQuote {
  id: string;
  text: string;
  work: string;
  themes: string[];
}

export interface Commentary {
  quote: EscrivaQuote;
  wayPoint?: WayPoint | null;
}

export interface WayPoint {
  number: number;
  url: string;
}

export interface OnlineCommentary {
  source: "evangeli" | "catholic-daily-reflections" | "lumen-impulse";
  sourceName: string;
  title: string | null;
  excerpt: string;
  url: string;
}
