"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchLandingBanners,
  markPopupShown,
  pickDuePopup,
  readDismissedBanners,
  saveDismissedBanners,
  type SiteBanner,
} from "@/lib/banners";
import { Home2BannerPopup } from "@/components/Home2BannerPopup";

const SLIDE_EVERY_MS = 6000;
const POPUP_DELAY_MS = 1200;

function BannerImage({ banner }: { banner: SiteBanner }) {
  // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary images; the site is a static export with unoptimized images.
  return <img src={banner.image_url} alt={banner.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />;
}

export function Home2Banners() {
  const [banners, setBanners] = useState<SiteBanner[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [popup, setPopup] = useState<SiteBanner | null>(null);
  const allIds = useRef<number[]>([]);
  const closePopup = useCallback(() => setPopup(null), []);

  useEffect(() => {
    const controller = new AbortController();
    let popupTimer: number | undefined;
    void fetchLandingBanners(controller.signal).then((live) => {
      if (controller.signal.aborted) return;
      allIds.current = live.map((b) => b.id);
      const dismissed = readDismissedBanners().filter((id) => allIds.current.includes(id));
      saveDismissedBanners(dismissed);
      setBanners(live.filter((b) => b.display !== "popup" && !dismissed.includes(b.id)));

      const due = pickDuePopup(live.filter((b) => b.display === "popup"));
      if (!due) return;
      // Wait for the image so the overlay never opens blank; skip it if the image fails.
      const preload = new Image();
      preload.onload = () => {
        if (controller.signal.aborted) return;
        popupTimer = window.setTimeout(() => {
          markPopupShown(due, allIds.current);
          setPopup(due);
        }, POPUP_DELAY_MS);
      };
      preload.src = due.image_url;
    });
    return () => {
      controller.abort();
      window.clearTimeout(popupTimer);
    };
  }, []);

  useEffect(() => {
    if (banners.length < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % banners.length), SLIDE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  const popupOverlay = popup ? <Home2BannerPopup banner={popup} onClose={closePopup} /> : null;

  if (banners.length === 0) return popupOverlay;

  const current = Math.min(index, banners.length - 1);

  const dismiss = (banner: SiteBanner) => {
    const next = banners.filter((b) => b.id !== banner.id);
    const dismissed = [...readDismissedBanners().filter((id) => allIds.current.includes(id)), banner.id];
    saveDismissedBanners(dismissed);
    setBanners(next);
    setIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
  };

  return (
    <>
      {popupOverlay}
      <section aria-label="Announcements" className="bg-[#e8f4ea] py-6 sm:py-8">
        <div className="site-container">
          <div
            className="relative overflow-hidden rounded-2xl shadow-[0_10px_30px_rgba(13,36,18,0.12)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
              {banners.map((banner, i) => {
                const href = banner.link_type === "url" && banner.link_value ? banner.link_value : null;
                const external = href != null && !href.startsWith(window.location.origin);
                return (
                  <div key={banner.id} className="aspect-[4/1] w-full flex-shrink-0" aria-hidden={i !== current}>
                    {href ? (
                      <a
                        href={href}
                        tabIndex={i === current ? 0 : -1}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="block h-full w-full"
                      >
                        <BannerImage banner={banner} />
                      </a>
                    ) : (
                      <BannerImage banner={banner} />
                    )}
                  </div>
                );
              })}
            </div>
  
            <button
              type="button"
              onClick={() => dismiss(banners[current])}
              aria-label="Hide this banner"
              className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
  
          {banners.length > 1 ? (
            <div className="mt-3 flex justify-center gap-1.5">
              {banners.map((banner, i) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show banner ${i + 1} of ${banners.length}`}
                  aria-current={i === current}
                  className={`h-1.5 rounded-full transition-all ${i === current ? "w-5 bg-[#1b5c2a]" : "w-1.5 bg-[#1b5c2a]/25 hover:bg-[#1b5c2a]/45"}`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
