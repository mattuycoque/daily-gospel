import { NextResponse } from "next/server";
import webpush from "web-push";
import { todayIsoInTimeZone } from "@/lib/dates";
import { getDailyReadings } from "@/lib/readings";
import { getEnrichedCommentary } from "@/lib/commentary/escriva";
import { getAllSubscriptions, removeSubscription } from "@/lib/push/store";

export const dynamic = "force-dynamic";

/**
 * Hit daily by Vercel Cron. Sends every subscribed device today's word from
 * The Way — the same quote shown in the app's commentary card.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject = process.env.VAPID_SUBJECT;
  if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
    return NextResponse.json({ error: "Push not configured" }, { status: 503 });
  }
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const subscriptions = await getAllSubscriptions();
  if (subscriptions.length === 0) {
    return NextResponse.json({ sent: 0, total: 0 });
  }

  const dateIso = todayIsoInTimeZone();
  const readings = await getDailyReadings(dateIso);
  const gospel = readings.readings.find((r) => r.kind === "gospel");
  const commentary = await getEnrichedCommentary(dateIso, gospel?.text ?? "");

  const payload = JSON.stringify({
    title: "A word from St. Josemaria",
    body: commentary.quote.text,
    url: "/",
  });

  let sent = 0;
  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(subscription, payload);
        sent += 1;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        // Gone/Not Found — the subscription is dead; stop tracking it.
        if (statusCode === 404 || statusCode === 410) {
          await removeSubscription(subscription.endpoint);
        }
      }
    })
  );

  return NextResponse.json({ sent, total: subscriptions.length });
}
