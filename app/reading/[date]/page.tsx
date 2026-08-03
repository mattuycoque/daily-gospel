import { notFound, redirect } from "next/navigation";
import { DateNav } from "@/components/DateNav";
import { ReadingsView } from "@/components/ReadingsView";
import { CommentaryCard } from "@/components/CommentaryCard";
import { GospelCommentaryCard } from "@/components/GospelCommentaryCard";
import { clampToWindow, isWithinWindow, todayIsoInTimeZone } from "@/lib/dates";
import { getDailyReadings } from "@/lib/readings";
import { getEnrichedCommentary } from "@/lib/commentary/escriva";
import { getOnlineGospelCommentary } from "@/lib/commentary/gospelCommentary";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// The requested date must always be checked against "today" fresh on every
// request (not cached at build/deploy time); individual data fetches below
// still use their own daily revalidation.
export const dynamic = "force-dynamic";

export default async function ReadingPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  if (!DATE_PATTERN.test(date)) {
    notFound();
  }

  const todayIso = todayIsoInTimeZone();

  if (!isWithinWindow(date, todayIso)) {
    redirect(`/reading/${clampToWindow(date, todayIso)}`);
  }

  const [readings, onlineCommentary] = await Promise.all([
    getDailyReadings(date),
    getOnlineGospelCommentary(date),
  ]);
  const gospel = readings.readings.find((r) => r.kind === "gospel");
  const commentary = await getEnrichedCommentary(date, gospel?.text ?? "");

  return (
    <>
      <DateNav date={date} todayIso={todayIso} />
      <ReadingsView readings={readings} />
      <CommentaryCard commentary={commentary} />
      <GospelCommentaryCard commentary={onlineCommentary} />
    </>
  );
}
