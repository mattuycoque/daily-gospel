import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

// Not sensitive — just clears the fetch cache, safe to trigger from the app UI.
export const dynamic = "force-dynamic";

export async function POST() {
  revalidateTag("readings", "max");
  revalidateTag("commentary", "max");
  revalidateTag("caminho", "max");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
