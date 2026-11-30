import type { Metadata } from "next";
import Link from "next/link";
import { Home2Header } from "@/components/Home2Header";
import { Home2Footer } from "@/components/Home2Footer";
import { siteConfig } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Trust & Safety",
  description:
    "How GoQuick keeps requesters and runners safe: escrow payments, verified runners, and support.",
  path: "/trust-safety",
});

function TitleSquiggle({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "mx-auto mt-4 w-44 text-[#ffe600] sm:w-56"}
      viewBox="0 0 180 14"
      fill="none"
      aria-hidden
    >
      <path
        d="M2 10 C18 2 28 12 44 8 C60 4 70 12 86 7 C102 2 112 12 128 8 C144 4 156 11 178 6"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function toTelHref(phone: string) {
  return `tel:+${phone.replace(/\(0\)/g, "").replace(/\D/g, "")}`;
}

const lastUpdated = new Date().toLocaleDateString("en-NG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const headingClass =
  "flex items-start gap-3 font-montserrat text-lg font-black leading-tight tracking-tight text-[#308030] sm:text-xl";
const bodyClass =
  "mt-3 font-montserrat text-sm font-semibold leading-relaxed text-[#0d2412]/80 sm:text-base";
const listClass =
  "mt-4 space-y-2 font-montserrat text-sm font-semibold leading-relaxed text-[#0d2412]/80 sm:text-base";
const linkClass = "font-extrabold text-[#1b5c2a] underline underline-offset-2";

function SectionNum({ n }: { n: string }) {
  return <span className="home2-street-tag mt-0.5 shrink-0 bg-[#308030] text-[#ffe600]">{n}</span>;
}

export default function TrustSafetyPage() {
  return (
    <div className="min-h-screen bg-[#e8f4ea] text-[#0d2412]">
      <Home2Header />

      <section
        className="relative overflow-hidden bg-[#308030] text-[#e8f4ea]"
        aria-labelledby="trust-heading"
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-10 pt-28 text-center font-montserrat sm:px-8 sm:pb-12 sm:pt-32">
          <h1
            id="trust-heading"
            className="text-[1.65rem] font-black leading-none tracking-tight sm:text-4xl md:text-5xl"
          >
            Trust &amp; <span className="text-[#ffe600]">Safety</span>
          </h1>
          <TitleSquiggle className="mx-auto mt-3 w-36 text-[#ffe600] sm:w-44" />
          <p className="mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-[#e8f4ea]/85 sm:text-base">
            Built to earn your trust and keep every errand safer for requesters and runners.
          </p>
          <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.16em] text-[#e8f4ea]/80 sm:text-sm">
            Last updated {lastUpdated}
          </p>
        </div>
      </section>

      <main className="site-container py-12 sm:py-16 lg:py-20">
        <article className="home2-service-card mx-auto max-w-3xl space-y-10 bg-white p-5 sm:space-y-12 sm:p-10">
          <section>
            <h2 className={headingClass}>
              <SectionNum n="01" />
              <span>Our commitment</span>
            </h2>
            <p className={bodyClass}>
              In our endeavour to earn your trust and keep you safe, GoQuick has built features that set your
              mind at ease, from escrow payments to runner verification and responsive support. These
              practices work together with our{" "}
              <Link href="/community-guidelines" className={linkClass}>
                Community Guidelines
              </Link>{" "}
              and{" "}
              <Link href="/terms" className={linkClass}>
                Terms of Service
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="02" />
              <span>Secured payments</span>
            </h2>
            <p className={bodyClass}>
              Pay securely through GoQuick before (or as) work starts: card, bank channels, or wallet top-up
              as available in the app. Funds are held in escrow so runners know the job is funded, and
              requesters know money is only released when the errand is completed under platform rules. Avoid
              settling the full job fee in cash off-platform; that removes your escrow protection.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="03" />
              <span>Verified runners</span>
            </h2>
            <p className={bodyClass}>
              Runners complete verification steps before taking paid jobs. As a standard safety precaution we
              request government-issued identity and related checks so you can work with people who have been
              reviewed against our process.
            </p>
            <p className={`${bodyClass} font-extrabold text-[#0d2412]`}>Verification methods include:</p>
            <ul className={listClass}>
              <li>
                <strong className="text-[#0d2412]">Government ID:</strong> runners submit valid ID (and
                related KYC steps) so we can confirm they are who they say they are.
              </li>
              <li>
                <strong className="text-[#0d2412]">Selfie / photo checks:</strong> where required, runners
                confirm their ID belongs to them.
              </li>
              <li>
                <strong className="text-[#0d2412]">Mobile number:</strong> a working phone is required so we
                (and the matched job flow) can reach them when needed.
              </li>
              <li>
                <strong className="text-[#0d2412]">Email:</strong> accounts use a working email for
                notifications and recovery.
              </li>
              <li>
                <strong className="text-[#0d2412]">Driver’s licence:</strong> for jobs that involve driving,
                you may ask whether the runner is licensed; we encourage runners who drive for errands to hold
                a valid licence.
              </li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="04" />
              <span>Safety tips</span>
            </h2>
            <p className={bodyClass}>
              When posting or completing an errand on GoQuick, these tips help you get the most out of the
              platform safely:
            </p>
            <ul className={listClass}>
              <li>
                • Don’t put unnecessary personal details (full legal name, exact home layout, etc.) in the
                public job title or description. Share what the runner needs through job details and in-app
                chat once matched.
              </li>
              <li>
                • Prefer GoQuick chat for job communication so there is a record if support needs to help with
                trust, safety, or a dispute.
              </li>
              <li>• Review the runner’s profile carefully before confirming or proceeding.</li>
              <li>
                • For vehicle jobs, you may ask to see a driver’s licence or other ID before they start.
              </li>
              <li>
                • Be specific about scope, location, timing, and budget so both parties stay aligned. Ask if
                they have the capacity for your errand.
              </li>
              <li>
                • Don’t release payment outside escrow until you’re satisfied. If something goes wrong, try to
                resolve with the other party first, then contact GoQuick support.
              </li>
              <li>• Keep chats and key details for your records.</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="05" />
              <span>Customer support</span>
            </h2>
            <p className={bodyClass}>
              Our support team is here to help when an errand needs attention: funding, matching, completion,
              or disputes. Reach us anytime via the channels below and we’ll work to make sure you’re
              satisfied.
            </p>
            <p className={bodyClass}>
              Email{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className={linkClass}>
                {siteConfig.contact.email}
              </a>{" "}
              or call{" "}
              <a href={toTelHref(siteConfig.contact.phone)} className={linkClass}>
                {siteConfig.contact.phone}
              </a>
              . You can also use our{" "}
              <Link href="/contact" className={linkClass}>
                contact page
              </Link>
              .
            </p>
          </section>
        </article>
      </main>

      <Home2Footer />
    </div>
  );
}
