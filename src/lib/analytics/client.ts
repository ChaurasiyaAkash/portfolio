"use client";

export function trackAnalyticsEvent(
  eventName: string,
  properties?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;

  const w = window as unknown as {
    umami?: { track: (name: string, data?: Record<string, unknown>) => void };
    posthog?: { capture: (name: string, data?: Record<string, unknown>) => void };
  };

  try {
    if (w.umami && typeof w.umami.track === "function") {
      w.umami.track(eventName, properties);
    }
    if (w.posthog && typeof w.posthog.capture === "function") {
      w.posthog.capture(eventName, properties);
    }
  } catch {
    // Analytics should never break UX
  }
}
