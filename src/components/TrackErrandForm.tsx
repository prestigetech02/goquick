"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  fetchPublicTrack,
  isTerminalStatus,
  isValidTrackingIdFormat,
  normalizeTrackingId,
  statusLabel,
  type PublicTrackPayload,
} from "@/lib/track";
import { TrackStatusTimeline } from "@/components/TrackStatusTimeline";

function formatWhen(iso: string | null | undefined): string {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function TrackErrandForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get("id") ?? "";

  const [input, setInput] = useState(idFromUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [track, setTrack] = useState<PublicTrackPayload | null>(null);

  async function lookup(raw: string, pushUrl: boolean) {
    const id = normalizeTrackingId(raw);
    setError(null);
    setTrack(null);

    if (!id) {
      setError("Enter your GoQuick tracking ID.");
      return;
    }
    if (!isValidTrackingIdFormat(id)) {
      setError("Tracking IDs look like GQTRK_XXXXXXXXXXXXXXXX.");
      return;
    }

    setLoading(true);
    const result = await fetchPublicTrack(id);
    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setTrack(result.track);
    setInput(id);
    if (pushUrl) {
      router.replace(`/track?id=${encodeURIComponent(id)}`);
    }
  }

  useEffect(() => {
    if (!idFromUrl) return;
    setInput(idFromUrl);
    void lookup(idFromUrl, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idFromUrl]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void lookup(input, true);
  }

  return (
    <div className="mx-auto w-full max-w-xl font-montserrat">
      <form
        onSubmit={onSubmit}
        className="rounded-[1.5rem] border-[2.5px] border-[#0d2412] bg-white p-5 shadow-[4px_4px_0_#dbab29] sm:p-6"
      >
        <label htmlFor="tracking-id" className="block text-sm font-extrabold text-[#0d2412]">
          Tracking ID
        </label>
        <p className="mt-1 text-xs font-medium text-[#0d2412]/70">
          From your order confirmation or partner shop. Starts with{" "}
          <code className="font-bold">GQTRK_</code>
        </p>
        <input
          id="tracking-id"
          name="tracking_id"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="GQTRK_XXXXXXXXXXXXXXXX"
          autoComplete="off"
          spellCheck={false}
          className="mt-3 w-full rounded-full border-[2px] border-[#0d2412] bg-[#e8f4ea] px-4 py-3 font-mono text-sm font-semibold text-[#0d2412] outline-none placeholder:text-[#0d2412]/35 focus:border-[#1b5c2a]"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b5c2a] px-5 py-3 text-sm font-extrabold text-[#e8f4ea] shadow-[0_4px_0_#0d2412] transition hover:translate-y-px hover:bg-[#0d5e27] disabled:opacity-60"
        >
          {loading ? "Checking…" : "Track errand"}
          {!loading ? <span aria-hidden>→</span> : null}
        </button>
      </form>

      {error ? (
        <p
          className="mt-4 rounded-2xl border-[2px] border-[#b84545] bg-[#fdeded] px-4 py-3 text-sm font-semibold text-[#b84545]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {track ? (
        <div className="mt-5 rounded-[1.5rem] border-[2.5px] border-[#0d2412] bg-white p-5 shadow-[4px_4px_0_#308030] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                Status
              </p>
              <p
                className={`mt-1 text-xl font-black ${
                  isTerminalStatus(track.status) ? "text-[#b84545]" : "text-[#1b5c2a]"
                }`}
              >
                {statusLabel(track.status)}
              </p>
            </div>
            <span
              className={`home2-street-tag ${
                isTerminalStatus(track.status)
                  ? "bg-[#b84545] text-white"
                  : track.matched
                    ? "bg-[#308030] text-[#ffe600]"
                    : "bg-[#0d2412] text-[#ffe600]"
              }`}
            >
              {isTerminalStatus(track.status)
                ? statusLabel(track.status)
                : track.matched
                  ? "Runner matched"
                  : "Awaiting runner"}
            </span>
          </div>

          <TrackStatusTimeline track={track} />

          <dl className="mt-6 grid gap-3 border-t-[2px] border-[#0d2412]/10 pt-5 text-sm">
            <div>
              <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                Tracking ID
              </dt>
              <dd className="mt-0.5 break-all font-mono font-semibold text-[#0d2412]">
                {track.tracking_id ?? "-"}
              </dd>
            </div>
            {track.code ? (
              <div>
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                  Errand code
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0d2412]">{track.code}</dd>
              </div>
            ) : null}
            {track.title ? (
              <div>
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                  Title
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0d2412]">{track.title}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                Pickup
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0d2412]">
                {track.pickup?.address ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                Dropoff
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0d2412]">
                {track.dropoff?.address ?? "-"}
              </dd>
            </div>
            {track.runner?.name ? (
              <div>
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                  Runner
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0d2412]">{track.runner.name}</dd>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                  Created
                </dt>
                <dd className="mt-0.5 font-medium text-[#0d2412]">
                  {formatWhen(track.timestamps?.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/50">
                  Updated
                </dt>
                <dd className="mt-0.5 font-medium text-[#0d2412]">
                  {formatWhen(track.timestamps?.updated_at)}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
