import { Spinner } from "@/components/Spinner";

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
      <Spinner className="h-7 w-7" />
      <p className="text-sm text-muted">Loading today&apos;s readings…</p>
    </div>
  );
}
