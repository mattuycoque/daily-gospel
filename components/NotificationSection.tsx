"use client";

import { useEffect, useState } from "react";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

type Status = "checking" | "unsupported" | "on" | "off" | "loading" | "error" | "denied";

/**
 * Toggle for daily push notifications of St. Josemaria's word for the day
 * (same quote shown in the Commentary card). Requires HTTPS + a service
 * worker; on iOS this only works once the app is added to the Home Screen
 * (iOS 16.4+) — see the Add to Home Screen section above this one.
 */
export function NotificationSection() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (!cancelled) setStatus("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setStatus("denied");
        return;
      }
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (!cancelled) setStatus(subscription ? "on" : "off");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    if (!VAPID_PUBLIC_KEY) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      setStatus("on");
    } catch {
      setStatus("error");
    }
  }

  async function disable() {
    setStatus("loading");
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setStatus("off");
    } catch {
      setStatus("error");
    }
  }

  const isOn = status === "on";
  const isBusy = status === "loading" || status === "checking";

  return (
    <div className="mt-6 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Daily notification
          </p>
          <p className="mt-1 text-sm text-foreground/90">
            Get today&apos;s word from St. Josemaria (The Way) each morning.
          </p>
          <p className="mt-1 text-xs text-amber-500 dark:text-amber-400">Under development</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label="Toggle daily notification"
          disabled={isBusy}
          onClick={() => (isOn ? disable() : enable())}
          className={`relative h-7 w-12 shrink-0 rounded-full border border-border transition-colors disabled:opacity-50 ${
            isOn ? "bg-accent" : "bg-surface"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${
              isOn ? "translate-x-[1.375rem]" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>
      {status === "denied" && (
        <p className="mt-2 text-xs text-red-500">
          Notifications are blocked for this site in your browser settings.
        </p>
      )}
      {status === "error" && (
        <p className="mt-2 text-xs text-red-500">Something went wrong — please try again.</p>
      )}
      <p className="mt-2 text-xs text-muted">
        On iPhone, add this app to your Home Screen first (iOS 16.4+) for notifications to work.
      </p>
    </div>
  );
}
