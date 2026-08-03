"use client";

import { useState } from "react";

const STEPS: Record<"ios" | "android", string[]> = {
  ios: [
    "Open this site in Safari.",
    "Tap the Share icon (square with an arrow pointing up).",
    "Scroll down and tap \u201cAdd to Home Screen\u201d.",
    "Tap \u201cAdd\u201d in the top right corner.",
  ],
  android: [
    "Open this site in Chrome.",
    "Tap the \u22ee menu in the top right.",
    "Tap \u201cAdd to Home screen\u201d (or \u201cInstall app\u201d).",
    "Tap \u201cAdd\u201d / \u201cInstall\u201d to confirm.",
  ],
};

export function AddToHomeScreenSection() {
  const [platform, setPlatform] = useState<"ios" | "android">("ios");

  return (
    <div className="mt-6 border-t border-border pt-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Add to Home Screen
      </p>
      <div className="mt-3 inline-flex rounded-full border border-border p-0.5 text-xs">
        {(["ios", "android"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setPlatform(option)}
            aria-pressed={platform === option}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              platform === option
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {option === "ios" ? "iOS" : "Android"}
          </button>
        ))}
      </div>
      <ol className="mt-3 flex flex-col gap-2 text-sm leading-snug text-foreground/90">
        {STEPS[platform].map((step, index) => (
          <li key={index} className="flex gap-2">
            <span className="text-muted">{index + 1}.</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
