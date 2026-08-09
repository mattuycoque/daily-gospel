import * as cheerio from "cheerio";
import { toUsccbDateParam } from "./dates";
import type { ReadingCitation, ReadingKind } from "./types";

const USCCB_BASE = "https://bible.usccb.org/bible/readings";

function kindFromLabel(label: string): ReadingKind | null {
  const normalized = label.trim().toLowerCase();
  if (normalized.startsWith("reading 1")) return "reading1";
  if (normalized.startsWith("reading 2")) return "reading2";
  if (normalized.startsWith("responsorial psalm")) return "psalm";
  if (normalized.startsWith("alleluia") || normalized.startsWith("gospel acclamation"))
    return "alleluia";
  if (normalized.startsWith("gospel")) return "gospel";
  return null;
}

export interface UsccbPage {
  liturgicalDay: string;
  lectionary: string | null;
  citations: ReadingCitation[];
  sourceUrl: string;
}

export async function fetchUsccbPage(dateIso: string): Promise<UsccbPage> {
  const dateParam = toUsccbDateParam(dateIso);
  const sourceUrl = `${USCCB_BASE}/${dateParam}.cfm`;
  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml",
  };

  // A non-2xx response is still cached by Next's fetch cache for the full
  // revalidate window (same as a successful one), so a single transient
  // USCCB error/rate-limit can otherwise "stick" for 24h. Retry once,
  // bypassing the cache entirely, before giving up.
  let response = await fetch(sourceUrl, {
    headers,
    next: { revalidate: 86_400, tags: ["readings"] },
  });
  if (!response.ok) {
    response = await fetch(sourceUrl, { headers, cache: "no-store" });
  }
  if (!response.ok) {
    throw new Error(`USCCB request failed (${response.status}) for ${sourceUrl}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  const liturgicalDay = $(".b-lectionary h2").first().text().replace(/\s+/g, " ").trim();
  const lectionaryText = $(".b-lectionary p").first().text().trim();
  const lectionary = lectionaryText.replace(/^Lectionary:\s*/i, "") || null;

  const citations: ReadingCitation[] = [];
  $(".b-verse").each((_, el) => {
    const label = $(el).find(".content-header h3.name").first().text().replace(/\s+/g, " ").trim();
    const citation = $(el)
      .find(".content-header .address a")
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim();
    const kind = kindFromLabel(label);
    if (!kind || !citation) return;

    if (kind === "psalm") {
      // The refrain's own verse reference (e.g. "R. (8)", "R. (1a)", "R.
      // (8bc)") is printed ahead of the sung response text in the psalm's
      // body; only the verse number itself is reused (fetched separately,
      // in the public-domain translation) — not USCCB's licensed wording.
      const bodyText = $(el).find(".content-body").first().text();
      const responseMatch = bodyText.match(/R\.\s*\(([^)]+)\)/);
      citations.push({ kind, label, citation, responseRef: responseMatch?.[1] });
      return;
    }

    citations.push({ kind, label, citation });
  });

  if (!liturgicalDay || citations.length === 0) {
    throw new Error(`Unable to parse USCCB readings page at ${sourceUrl}`);
  }

  return { liturgicalDay, lectionary, citations, sourceUrl };
}
