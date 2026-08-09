import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { safeEqual } from "@/lib/auth";

/**
 * Hit daily by Vercel Cron to pre-warm the fetch cache for the boundary dates
 * of the -1/+5 day window. Requires header `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!safeEqual(authHeader ?? "", `Bearer ${process.env.CRON_SECRET}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("readings", "max");
  revalidateTag("commentary", "max");
  revalidateTag("caminho", "max");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
