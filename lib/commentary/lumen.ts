import type { OnlineCommentary } from "../types";

const LUMEN_BASE = "https://michaelporwol.github.io/lumen-impulse/impulses";

interface LumenImpulseSection {
  title?: string;
  titel?: string;
  text: string;
}

interface LumenImpulseFile {
  date: string;
  impulses?: {
    en?: {
      impuls?: LumenImpulseSection;
      mitnahme?: LumenImpulseSection;
    };
  };
}

/**
 * Lumen Impulse (lumenexamen.com) publishes a nightly AI-generated English
 * reflection as static JSON on GitHub Pages. Reflections are CC BY 4.0 and
 * require attribution. The AI generation step is best-effort on their end
 * (their own docs note it can fail for a given night), so a missing
 * `impulses` field for a date is expected and just means "try the next
 * fallback", not an error.
 */
export async function fetchLumenImpulse(dateIso: string): Promise<OnlineCommentary | null> {
  try {
    const response = await fetch(`${LUMEN_BASE}/${dateIso}.json`, {
      next: { revalidate: 86_400, tags: ["commentary"] },
    });
    if (!response.ok) return null;

    const data = (await response.json()) as LumenImpulseFile;
    const en = data.impulses?.en;
    const impuls = en?.impuls;
    const mitnahme = en?.mitnahme;
    if (!impuls?.text) return null;

    const excerpt = mitnahme?.text ? `${impuls.text} ${mitnahme.text}` : impuls.text;

    return {
      source: "lumen-impulse",
      sourceName: "Lumen Impulse — lumenexamen.com",
      title: impuls.title ?? null,
      excerpt,
      url: "https://lumenexamen.com",
    };
  } catch {
    return null;
  }
}
