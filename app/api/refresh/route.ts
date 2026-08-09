import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

// Not sensitive — just clears the fetch cache, safe to trigger from the app UI.
export const dynamic = "force-dynamic";

export async function POST() {
  // { expire: 0 } (not "max"): the user just clicked Refresh and expects the
  // very next request to serve fresh content immediately, not the
  // stale-while-revalidate content "max" would still return once more.
  revalidateTag("readings", { expire: 0 });
  revalidateTag("commentary", { expire: 0 });
  revalidateTag("caminho", { expire: 0 });
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
