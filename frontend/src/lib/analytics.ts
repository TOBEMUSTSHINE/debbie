import type { AnalyticsEventInput } from "../shared/types";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const VISITOR_KEY = "debbie_vid";

export function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

export function track(event: Omit<AnalyticsEventInput, "visitorId">): void {
  const payload: AnalyticsEventInput = {
    ...event,
    visitorId: getVisitorId(),
    path: event.path ?? window.location.pathname,
    referrer: event.referrer ?? (document.referrer || undefined),
  };

  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon(
      `${API_URL}/analytics/events`,
      new Blob([body], { type: "application/json" })
    );
    return;
  }

  void fetch(`${API_URL}/analytics/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
}
