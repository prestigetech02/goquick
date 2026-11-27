import type { Metadata } from "next";
import { Suspense } from "react";
import { Home2Header } from "@/components/Home2Header";
import { Home2Footer } from "@/components/Home2Footer";
import { TrackErrandForm } from "@/components/TrackErrandForm";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Track Errand | Live Delivery Status",
  description:
    "Track your GoQuick errand with a GQTRK_ tracking ID from your order confirmation or partner shop.",
  path: "/track",
});

function TitleSquiggle({ className = "mx-auto mt-4 w-44 text-[#ffe600] sm:w-56" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 14" fill="none" aria-hidden>
      <path
        d="M2 10 C18 2 28 12 44 8 C60 4 70 12 86 7 C102 2 112 12 128 8 C144 4 156 11 178 6"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TrackErrandPage() {
  return (
    <div className="min-h-screen bg-[#e8f4ea] text-[#0d2412]">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Track errand", path: "/track" },
        ])}
      />
      <Home2Header />

      <section
        className="relative overflow-hidden bg-[#308030] text-[#e8f4ea]"
        aria-labelledby="track-hero-heading"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 pb-12 pt-28 text-center font-montserrat sm:px-8 sm:pb-14 sm:pt-32">
          <span className="home2-street-tag bg-[#0d2412] text-[#ffe600]">Live status</span>
          <h1
            id="track-hero-heading"
            className="mt-5 text-[2.35rem] font-black leading-[0.95] tracking-tight sm:text-5xl md:text-6xl"
          >
            Track your
            <span className="text-[#ffe600]"> errand</span>
          </h1>
          <TitleSquiggle />
          <p className="mt-5 max-w-lg text-sm font-medium text-[#e8f4ea]/90 sm:text-base">
            Paste the GoQuick tracking ID from your order email or partner checkout.
          </p>
        </div>
      </section>

      <section className="relative z-[1] -mt-6 px-5 pb-16 sm:px-8 sm:pb-20">
        <Suspense
          fallback={
            <p className="mx-auto max-w-xl text-center font-montserrat text-sm font-semibold text-[#0d2412]/70">
              Loading tracker…
            </p>
          }
        >
          <TrackErrandForm />
        </Suspense>
      </section>

      <Home2Footer />
    </div>
  );
}
