"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toIsoDate } from "@/lib/dates";
import { Spinner } from "@/components/Spinner";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/reading/${toIsoDate(new Date())}`);
  }, [router]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
      <Spinner className="h-7 w-7" />
      <p className="text-sm text-muted">Loading today&apos;s Gospel…</p>
    </div>
  );
}
