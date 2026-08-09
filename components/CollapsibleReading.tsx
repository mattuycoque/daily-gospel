"use client";

import { useId, useState } from "react";

export function CollapsibleReading({
  label,
  citation,
  text,
  response,
}: {
  label: string;
  citation: string;
  text: string;
  response?: string;
}) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <div className="px-4 py-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex w-full cursor-pointer items-center justify-between gap-2 py-1 text-left"
      >
        <span>
          <span className="block text-sm font-medium">{label}</span>
          <span className="block text-xs text-muted">{citation}</span>
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-muted transition-transform motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        id={contentId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          {response && (
            <p className="mt-2 text-[0.95rem] font-medium italic text-foreground">
              “{response}”
            </p>
          )}
          <p className="mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed text-foreground/90">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9l6 6 6-6"
      />
    </svg>
  );
}
