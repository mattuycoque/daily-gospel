import * as cheerio from "cheerio";
import type { OnlineCommentary } from "../types";

const EVANGELI_BASE = "https://evangeli.net/gospel/day";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/**
 * evangeli.net ("222 priests comment on daily Gospel") publishes a dated
 * page per day with the Gospel and a priest-written reflection, and
 * explicitly invites other sites to republish it with attribution (see
 * their "evangeli.net in your Web" page). Unlike Opus Dei/Catholic Daily
 * Reflections, it isn't behind bot protection, so it's our primary source.
 */
export async function fetchEvangeliReflection(dateIso: string): Promise<OnlineCommentary | null> {
  try {
    const url = `${EVANGELI_BASE}/${dateIso}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 86_400, tags: ["commentary"] },
    });
    if (!response.ok) return null;

    const html = await response.text();
    const $ = cheerio.load(html);

    const excerpt = $(".thoughts_text").text().replace(/\s+/g, " ").trim();
    if (!excerpt) return null;

    const author = $(".autor_name").text().replace(/\s+/g, " ").trim();

    return {
      source: "evangeli",
      sourceName: author ? `${author} — evangeli.net` : "evangeli.net",
      title: null,
      excerpt,
      url,
    };
  } catch {
    return null;
  }
}
