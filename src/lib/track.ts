import { siteConfig } from "@/lib/site";

export type PublicTrackPayload = {
  tracking_id: string | null;
  code: string | null;
  status: string;
  matched: boolean;
  category: string | null;
  title: string | null;
  pickup: { address: string | null };
  dropoff: { address: string | null };
  runner: { name: string | null } | null;
  timestamps: {
    created_at: string | null;
    accepted_at: string | null;
    started_at?: string | null;
    completed_at: string | null;
    cancelled_at: string | null;
    updated_at: string | null;
  };
  tracking_url: string | null;
};

export type TrackTimelineState = "done" | "current" | "upcoming" | "skipped" | "terminal";

export type TrackTimelineStep = {
  id: string;
  label: string;
  detail: string;
  at: string | null;
  state: TrackTimelineState;
};

const HAPPY_PATH = [
  {
    id: "received",
    label: "Order received",
    detail: "We’ve got your errand and are lining things up.",
  },
  {
    id: "assigned",
    label: "Runner assigned",
    detail: "A GoQuick runner is on the job.",
  },
  {
    id: "on_the_way",
    label: "On the way",
    detail: "Runner is heading to pickup.",
  },
  {
    id: "picked_up",
    label: "Picked up",
    detail: "Package collected and moving to dropoff.",
  },
  {
    id: "delivered",
    label: "Delivered",
    detail: "Errand completed successfully.",
  },
] as const;

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase();
}

export function isTerminalStatus(status: string): boolean {
  return [
    "cancelled",
    "cancelled_by_buyer",
    "cancelled_by_runner",
    "failed",
    "disputed",
  ].includes(normalizeStatus(status));
}

/** Index into HAPPY_PATH for an active status. Completed => last index. */
function activeStepIndex(status: string): number {
  switch (normalizeStatus(status)) {
    case "accepted":
      return 1;
    case "on_my_way":
      return 2;
    case "arrived":
    case "in_progress":
    case "waiting_for_buyer":
      return 3;
    case "completed":
    case "delivered":
      return 4;
    case "searching":
    case "pending":
    case "draft":
    default:
      return 0;
  }
}

function terminalMeta(status: string): { label: string; detail: string } {
  switch (normalizeStatus(status)) {
    case "failed":
      return {
        label: "Failed",
        detail: "This errand could not be completed.",
      };
    case "disputed":
      return {
        label: "Issue reported",
        detail: "We’re reviewing this errand with support.",
      };
    default:
      return {
        label: "Cancelled",
        detail: "This errand was cancelled.",
      };
  }
}

/** Furthest happy-path index we can prove happened (for cancelled/failed flows). */
function provenReachedIndex(track: PublicTrackPayload): number {
  const ts = track.timestamps;
  let reached = 0;
  if (ts.accepted_at || track.matched) reached = Math.max(reached, 1);
  if (ts.started_at) reached = Math.max(reached, 3);
  if (ts.completed_at) reached = Math.max(reached, 4);
  return reached;
}

export function buildTrackTimeline(track: PublicTrackPayload): TrackTimelineStep[] {
  const ts = track.timestamps;
  const times: (string | null)[] = [
    ts.created_at,
    ts.accepted_at,
    null,
    ts.started_at ?? null,
    ts.completed_at,
  ];

  if (isTerminalStatus(track.status)) {
    const reached = provenReachedIndex(track);
    const steps: TrackTimelineStep[] = HAPPY_PATH.map((step, index): TrackTimelineStep => {
      const state: TrackTimelineState = index <= reached ? "done" : "skipped";
      return {
        id: step.id,
        label: step.label,
        detail: step.detail,
        at: index <= reached ? times[index] : null,
        state,
      };
    }).filter((step) => step.state === "done");

    const terminal = terminalMeta(track.status);
    steps.push({
      id: "terminal",
      label: terminal.label,
      detail: terminal.detail,
      at: ts.cancelled_at ?? ts.updated_at,
      state: "terminal",
    });
    return steps;
  }

  const current = activeStepIndex(track.status);
  const completed = current === 4 && ["completed", "delivered"].includes(normalizeStatus(track.status));

  return HAPPY_PATH.map((step, index) => {
    let state: TrackTimelineState;
    if (completed || index < current) state = "done";
    else if (index === current) state = "current";
    else state = "upcoming";

    return {
      id: step.id,
      label: step.label,
      detail: step.detail,
      at: state === "upcoming" ? null : times[index],
      state,
    };
  });
}

export function normalizeTrackingId(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidTrackingIdFormat(id: string): boolean {
  return /^GQTRK_[A-Z0-9]{8,}$/i.test(id.trim());
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    searching: "Looking for a runner",
    pending: "Pending",
    accepted: "Runner assigned",
    on_my_way: "Runner on the way",
    arrived: "Runner arrived",
    in_progress: "In progress",
    waiting_for_buyer: "Waiting for confirmation",
    completed: "Completed",
    cancelled: "Cancelled",
    cancelled_by_buyer: "Cancelled",
    cancelled_by_runner: "Cancelled",
    failed: "Failed",
    disputed: "Disputed",
  };
  return map[status] ?? status.replace(/_/g, " ");
}

export async function fetchPublicTrack(
  trackingId: string,
): Promise<{ ok: true; track: PublicTrackPayload } | { ok: false; message: string }> {
  const id = normalizeTrackingId(trackingId);
  if (!isValidTrackingIdFormat(id)) {
    return {
      ok: false,
      message: "Enter a valid tracking ID (starts with GQTRK_).",
    };
  }

  const base = siteConfig.apiBaseUrl.replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/track/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: { track?: PublicTrackPayload };
      error?: { message?: string };
    } | null;

    if (!res.ok || !json?.success || !json.data?.track) {
      return {
        ok: false,
        message: json?.error?.message ?? "We couldn’t find that errand. Check the ID and try again.",
      };
    }

    return { ok: true, track: json.data.track };
  } catch {
    return {
      ok: false,
      message: "Network error. Check your connection and try again.",
    };
  }
}
