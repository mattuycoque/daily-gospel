import * as cheerio from "cheerio";
import { fromIsoDate } from "../dates";
import type { OnlineCommentary } from "../types";
import { fetchLumenImpulse } from "./lumen";

const OPUS_DEI_URL = "https://opusdei.org/en/section/gospel-commentary/";
const REFLECTIONS_HOME = "https://catholic-daily-reflections.com";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const BROWSER_HEADERS = {
  "User-Agent": USER_AGENT,
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "en-US,en;q=0.9",
};

const FOOTER_MARKERS = [
  "Scripture Meditations",
  "More Gospel Reflections",
  "Divine Mercy Reflections",
  "Saints/Feasts for Today",
  "Mass Reading Options",
];

function formatLongDate(dateIso: string): string {
  return fromIsoDate(dateIso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * opusdei.org sits behind Cloudflare bot-protection and returns a JS
 * challenge page (never the article) to automated requests, so this
 * currently always resolves to null. It's left in place so we start
 * pulling their commentary automatically the moment they allow it.
 */
async function fetchOpusDeiCommentary(): Promise<OnlineCommentary | null> {
  try {
    const response = await fetch(OPUS_DEI_URL, {
      headers: BROWSER_HEADERS,
      next: { revalidate: 86_400, tags: ["commentary"] },
    });
    if (!response.ok) return null;

    const html = await response.text();
    if (html.includes("Just a moment") || html.includes("cf-chl")) return null;

    // If Opus Dei ever stops challenging bots, article discovery goes here.
    return null;
  } catch {
    return null;
  }
}

async function fetchCatholicDailyReflection(dateIso: string): Promise<OnlineCommentary | null> {
  try {
    const homeResponse = await fetch(REFLECTIONS_HOME, {
      headers: BROWSER_HEADERS,
      next: { revalidate: 86_400, tags: ["commentary"] },
    });
    if (!homeResponse.ok) return null;

    const homeHtml = await homeResponse.text();
    const $ = cheerio.load(homeHtml);
    const targetDate = formatLongDate(dateIso);

    let match: { title: string; url: string } | null = null;
    $("li.rss_item").each((_, el) => {
      if (match) return;
      const link = $(el).find("span.title a").first();
      const title = link.text().trim();
      const url = link.attr("href");
      const caption = $(el).find("div.rss_content").first().text();
      if (title && url && caption.includes(targetDate)) {
        match = { title, url };
      }
    });
    if (!match) return null;
    const { title, url } = match as { title: string; url: string };

    const postResponse = await fetch(url, {
      headers: BROWSER_HEADERS,
      next: { revalidate: 86_400, tags: ["commentary"] },
    });
    if (!postResponse.ok) return null;

    const postHtml = await postResponse.text();
    const post$ = cheerio.load(postHtml);
    const paragraphs = post$(".entry-content p")
      .map((_, p) => post$(p).text().replace(/\s+/g, " ").trim())
      .get()
      .filter(Boolean);

    const body = paragraphs.filter(
      (p) =>
        !/^[A-Za-z]+ \d{1,2}, \d{4}/.test(p) &&
        !/^(Main|Featured):/.test(p) &&
        p !== "Video" &&
        !FOOTER_MARKERS.some((marker) => p.startsWith(marker))
    );

    // The first remaining paragraph is usually the quoted Gospel passage
    // (already shown elsewhere in the app); skip it for the reflection excerpt.
    const excerptRaw = body.slice(1, 3).join(" ").trim();
    if (!excerptRaw) return null;
    const excerpt = excerptRaw.length > 700 ? `${excerptRaw.slice(0, 700).trim()}…` : excerptRaw;

    return {
      source: "catholic-daily-reflections",
      sourceName: "My Catholic Life! — Catholic Daily Reflections",
      title,
      excerpt,
      url,
    };
  } catch {
    return null;
  }
}

/**
 * Looks for a Gospel commentary for the given date. Tries Opus Dei first,
 * then falls back through other credible, scrapeable/consumable Catholic
 * sources until one has content for this date.
 */
export async function getOnlineGospelCommentary(
  dateIso: string
): Promise<OnlineCommentary | null> {
  return (
    (await fetchOpusDeiCommentary()) ??
    (await fetchCatholicDailyReflection(dateIso)) ??
    (await fetchLumenImpulse(dateIso))
  );
}
