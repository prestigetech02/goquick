import {
  buildTrackTimeline,
  type PublicTrackPayload,
  type TrackTimelineState,
} from "@/lib/track";

function formatWhen(iso: string | null | undefined): string | null {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function markerClasses(state: TrackTimelineState): string {
  switch (state) {
    case "done":
      return "border-[#1b5c2a] bg-[#1b5c2a] text-[#ffe600]";
    case "current":
      return "border-[#1b5c2a] bg-[#ffe600] text-[#0d2412] ring-4 ring-[#1b5c2a]/20";
    case "terminal":
      return "border-[#b84545] bg-[#b84545] text-white";
    case "skipped":
      return "border-[#0d2412]/25 bg-white text-[#0d2412]/35";
    default:
      return "border-[#0d2412]/30 bg-white text-[#0d2412]/40";
  }
}

function lineClasses(state: TrackTimelineState): string {
  if (state === "done") return "bg-[#1b5c2a]";
  if (state === "terminal") return "bg-[#b84545]";
  return "bg-[#0d2412]/15";
}

function MarkerIcon({ state }: { state: TrackTimelineState }) {
  if (state === "done") {
    return (
      <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path
          d="M2.5 6.2 L4.8 8.5 L9.5 3.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (state === "terminal") {
    return (
      <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (state === "current") {
    return <span className="h-2 w-2 rounded-full bg-current" aria-hidden />;
  }
  return <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />;
}

export function TrackStatusTimeline({ track }: { track: PublicTrackPayload }) {
  const steps = buildTrackTimeline(track);

  return (
    <ol className="mt-6 space-y-0" aria-label="Errand progress">
      {steps.map((step, index) => {
        const when = formatWhen(step.at);
        const isLast = index === steps.length - 1;
        const muted = step.state === "upcoming" || step.state === "skipped";

        return (
          <li key={step.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast ? (
              <span
                className={`absolute left-[11px] top-7 bottom-0 w-[2.5px] ${lineClasses(step.state)}`}
                aria-hidden
              />
            ) : null}

            <span
              className={`relative z-[1] mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[2px] ${markerClasses(step.state)}`}
            >
              <MarkerIcon state={step.state} />
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p
                  className={`text-sm font-extrabold ${
                    step.state === "terminal"
                      ? "text-[#b84545]"
                      : step.state === "current"
                        ? "text-[#1b5c2a]"
                        : muted
                          ? "text-[#0d2412]/45"
                          : "text-[#0d2412]"
                  }`}
                >
                  {step.label}
                </p>
                {step.state === "current" ? (
                  <span className="inline-flex items-center rounded-md bg-[#1b5c2a] px-1.5 py-0.5 text-[0.55rem] font-extrabold uppercase tracking-[0.08em] text-[#ffe600]">
                    Now
                  </span>
                ) : null}
              </div>
              <p className={`mt-0.5 text-xs font-medium ${muted ? "text-[#0d2412]/40" : "text-[#0d2412]/70"}`}>
                {step.detail}
              </p>
              {when ? (
                <p className="mt-1 text-[0.7rem] font-semibold text-[#0d2412]/50">{when}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
