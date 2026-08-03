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
}

export interface ReadingWithText extends ReadingCitation {
  text: string;
}

export interface DailyReadings {
  date: string;
  liturgicalDay: string;
  lectionary: string | null;
  readings: ReadingWithText[];
  sourceUrl: string;
}

export interface EscrivaQuote {
  id: string;
  text: string;
  work: string;
  themes: string[];
}

export interface Commentary {
  quote: EscrivaQuote;
}

export interface OnlineCommentary {
  source: "opusdei" | "catholic-daily-reflections";
  sourceName: string;
  title: string | null;
  excerpt: string;
  url: string;
}
