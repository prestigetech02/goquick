"use client";

import { useEffect, useRef } from "react";
import type { SiteBanner } from "@/lib/banners";

export function Home2BannerPopup({ banner, onClose }: { banner: SiteBanner; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const href = banner.link_type === "url" && banner.link_value ? banner.link_value : null;
  const external = href != null && !href.startsWith(window.location.origin);
  // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary images; the site is a static export with unoptimized images.
  const image = <img src={banner.image_url} alt={banner.title} className="h-full w-full object-cover" />;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={banner.title || "Announcement"}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-black/70 p-6"
      onClick={onClose}
    >
      <div
        className="aspect-[4/5] w-full max-w-[min(380px,calc((100dvh-160px)*0.8))] overflow-hidden rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
        onClick={(event) => event.stopPropagation()}
      >
        {href ? (
          <a
            href={href}
            onClick={onClose}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="block h-full w-full"
          >
            {image}
          </a>
        ) : (
          image
        )}
      </div>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-11 items-center justify-center rounded-full bg-white text-[#17211b] shadow-lg transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
