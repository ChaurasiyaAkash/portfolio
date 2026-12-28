export type AnalyticsProvider = "umami" | "posthog" | null;

export interface AnalyticsSummary {
  configured: boolean;
  provider: AnalyticsProvider;
  totalVisits: number | null;
  uniqueVisitors: number | null;
  bounceRatePct: number | null;
  viewModeSplit: { name: string; value: number }[];
  referrers: { source: string; visits: number }[];
  devices: { device: string; visits: number }[];
  countries: { country: string; visits: number }[];
  educationFunnel: { stop: string; visitors: number }[];
  setupNote: string;
}

export function getAnalyticsConfig() {
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const umamiSrc = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

  if (umamiId && umamiSrc) {
    return {
      provider: "umami" as const,
      umamiId,
      umamiSrc,
      posthogKey: null,
      posthogHost: null,
    };
  }
  if (posthogKey) {
    return {
      provider: "posthog" as const,
      umamiId: null,
      umamiSrc: null,
      posthogKey,
      posthogHost,
    };
  }
  return {
    provider: null,
    umamiId: null,
    umamiSrc: null,
    posthogKey: null,
    posthogHost: null,
  };
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const umamiToken = process.env.UMAMI_API_TOKEN;
  const umamiApiUrl = process.env.UMAMI_API_URL;

  if (umamiId && umamiToken && umamiApiUrl) {
    try {
      const endAt = Date.now();
      const startAt = endAt - 30 * 24 * 60 * 60 * 1000;
      const res = await fetch(
        `${umamiApiUrl.replace(/\/$/, "")}/api/websites/${umamiId}/stats?startAt=${startAt}&endAt=${endAt}`,
        {
          headers: { Authorization: `Bearer ${umamiToken}` },
          next: { revalidate: 300 },
        }
      );
      if (res.ok) {
        const stats = (await res.json()) as {
          pageviews?: { value?: number };
          visitors?: { value?: number };
          bounces?: { value?: number };
        };
        const pageviews = stats.pageviews?.value ?? 0;
        const visitors = stats.visitors?.value ?? 0;
        const bounces = stats.bounces?.value ?? 0;
        const bounceRatePct =
          visitors > 0 ? Math.round((bounces / visitors) * 100) : 0;

        return {
          configured: true,
          provider: "umami",
          totalVisits: pageviews,
          uniqueVisitors: visitors,
          bounceRatePct,
          viewModeSplit: [],
          referrers: [],
          devices: [],
          countries: [],
          educationFunnel: [],
          setupNote: "Connected to Umami Cloud / Self-hosted API.",
        };
      }
    } catch {
      // Fall through to clean unconfigured/error state without fabricating numbers
    }
  }

  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogPersonalKey = process.env.POSTHOG_PERSONAL_API_KEY;
  const posthogProjectId = process.env.POSTHOG_PROJECT_ID;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

  if (posthogKey && posthogPersonalKey && posthogProjectId) {
    return {
      configured: true,
      provider: "posthog",
      totalVisits: null,
      uniqueVisitors: null,
      bounceRatePct: null,
      viewModeSplit: [],
      referrers: [],
      devices: [],
      countries: [],
      educationFunnel: [],
      setupNote: `PostHog connected (${posthogHost}). Query insights via HogQL or PostHog Dashboard.`,
    };
  }

  return {
    configured: false,
    provider: null,
    totalVisits: null,
    uniqueVisitors: null,
    bounceRatePct: null,
    viewModeSplit: [],
    referrers: [],
    devices: [],
    countries: [],
    educationFunnel: [],
    setupNote:
      "Analytics provider is not configured. Set NEXT_PUBLIC_UMAMI_WEBSITE_ID (+ UMAMI_API_TOKEN) or NEXT_PUBLIC_POSTHOG_KEY in environment variables to populate live telemetry.",
  };
}
