export default function OfflinePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-base font-medium">You&apos;re offline</p>
      <p className="text-sm text-muted">
        Reconnect to load a new day&apos;s Gospel, or reopen a day you visited
        recently.
      </p>
    </div>
  );
}
