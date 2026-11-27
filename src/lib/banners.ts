import { siteConfig } from "@/lib/site";

export type SiteBanner = {
  id: number;
  title: string;
  display: "inline" | "popup";
  popup_frequency: "once" | "daily" | "every_open" | null;
  image_url: string;
  link_type: "none" | "url" | "screen";
  link_value: string | null;
  updated_at: string | null;
};

type FeedResponse = {
  success: boolean;
  data?: { banners: SiteBanner[] };
};

const DISMISSED_KEY = "goquick.banners.dismissed";
const POPUP_SEEN_KEY = "goquick.banners.popupSeen";
const POPUP_VISIT_KEY = "goquick.banners.popupThisVisit";
const DAY_MS = 24 * 60 * 60 * 1000;

type PopupSeen = Record<string, { v: string | null; at: number }>;

/** Admin-managed landing banners. The site is a static export, so this runs in the browser on each visit. */
export async function fetchLandingBanners(signal?: AbortSignal): Promise<SiteBanner[]> {
  try {
    const res = await fetch(`${siteConfig.apiBaseUrl}/banners?audience=landing`, { signal });
    if (!res.ok) return [];
    const json = (await res.json()) as FeedResponse;
    return json.success ? (json.data?.banners ?? []).filter((b) => b.image_url) : [];
  } catch {
    return [];
  }
}

export function readDismissedBanners(): number[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
  } catch {
    return [];
  }
}

/** Keeps only ids that are still live so the list never grows. */
export function saveDismissedBanners(ids: number[]) {
  try {
    window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(ids));
  } catch {
    // Private mode or storage full: the banner simply comes back next visit.
  }
}

function readPopupSeen(): PopupSeen {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(POPUP_SEEN_KEY) ?? "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as PopupSeen) : {};
  } catch {
    return {};
  }
}

/**
 * The first popup due on this visit, or null. At most one popup per browser
 * session; "once" comes back after an admin edits it, "daily" after 24 hours,
 * "every_open" on every new session.
 */
export function pickDuePopup(popups: SiteBanner[]): SiteBanner | null {
  try {
    if (window.sessionStorage.getItem(POPUP_VISIT_KEY)) return null;
  } catch {
    // No session storage: fall through and rely on the persisted record.
  }
  const seen = readPopupSeen();
  return (
    popups.find((popup) => {
      const record = seen[String(popup.id)];
      if (popup.popup_frequency === "every_open") return true;
      if (popup.popup_frequency === "daily") return !record || Date.now() - record.at >= DAY_MS;
      return !record || record.v !== popup.updated_at;
    }) ?? null
  );
}

export function markPopupShown(popup: SiteBanner, liveIds: number[]) {
  try {
    window.sessionStorage.setItem(POPUP_VISIT_KEY, "1");
  } catch {
    // Ignore; see pickDuePopup.
  }
  try {
    const seen = Object.fromEntries(Object.entries(readPopupSeen()).filter(([id]) => liveIds.includes(Number(id))));
    seen[String(popup.id)] = { v: popup.updated_at, at: Date.now() };
    window.localStorage.setItem(POPUP_SEEN_KEY, JSON.stringify(seen));
  } catch {
    // Private mode: the popup may show again next visit.
  }
}
