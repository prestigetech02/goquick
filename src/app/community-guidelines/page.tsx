import type { Metadata } from "next";
import Link from "next/link";
import { Home2Header } from "@/components/Home2Header";
import { Home2Footer } from "@/components/Home2Footer";
import { siteConfig } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Community Guidelines",
  description:
    "GoQuick community standards for requesters and runners: posting rules, conduct, payments, and safety.",
  path: "/community-guidelines",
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

export default function CommunityGuidelinesPage() {
  return (
    <div className="min-h-screen bg-[#e8f4ea] text-[#0d2412]">
      <Home2Header />

      <section
        className="relative overflow-hidden bg-[#308030] text-[#e8f4ea]"
        aria-labelledby="guidelines-heading"
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-10 pt-28 text-center font-montserrat sm:px-8 sm:pb-12 sm:pt-32">
          <h1
            id="guidelines-heading"
            className="text-[1.45rem] font-black leading-none tracking-tight sm:text-4xl md:text-5xl"
          >
            Community <span className="text-[#ffe600]">Guidelines</span>
          </h1>
          <TitleSquiggle className="mx-auto mt-3 w-40 text-[#ffe600] sm:w-52" />
          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-[#e8f4ea]/80 sm:text-sm">
            Last updated {lastUpdated}
          </p>
        </div>
      </section>

      <main className="site-container py-12 sm:py-16 lg:py-20">
        <article className="home2-service-card mx-auto max-w-3xl space-y-10 bg-white p-5 sm:space-y-12 sm:p-10">
          <section>
            <h2 className={headingClass}>
              <SectionNum n="01" />
              <span>Why these guidelines exist</span>
            </h2>
            <p className={bodyClass}>
              GoQuick connects people who need work done with verified runners who are ready to do it. As our
              community grows, everyone must follow standards that keep the platform reliable, safe, and fair.
              We enforce these guidelines to protect integrity and transparency so requesters and runners can
              have a great experience.
            </p>
            <p className={bodyClass}>
              GoQuick helps facilitate a trustworthy marketplace and will help resolve issues when they arise.
              In return, we ask for your cooperation and timely responses to our support team. If you suspect a
              member has violated these guidelines,{" "}
              <Link href="/contact" className={linkClass}>
                report it to us
              </Link>{" "}
              as soon as possible. This document will evolve as we grow.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="02" />
              <span>Posting guidelines</span>
            </h2>
            <p className={bodyClass}>
              The GoQuick marketplace helps you get more done in a respectful, rewarding environment. Follow
              these rules when creating or accepting errands:
            </p>
            <ul className={listClass}>
              <li>• Errands must be legal under Nigerian law</li>
              <li>• Prohibited or restricted items may not be listed or carried</li>
              <li>• Clear scope, timing, pickup/drop-off, and budget are required</li>
              <li>• No escort, adult, or sexual services</li>
              <li>• Posts must be genuine errand requests, not ads or spam</li>
              <li>• No advertising unrelated products or services in the feed</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="03" />
              <span>Who completes the job</span>
            </h2>
            <p className={bodyClass}>
              When a runner accepts (or is assigned) your errand, that runner should be the person who completes
              it. Sending someone else in their place, or bringing unapproved helpers without disclosure, is
              treated as subcontracting and is not supported on GoQuick. Requesters and runners should keep
              communication in-app so status, proof, and support stay clear.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="04" />
              <span>Private information</span>
            </h2>
            <p className={bodyClass}>
              To protect privacy and keep jobs on-platform, do not publicly share phone numbers, home addresses
              beyond what the job requires, bank details, or other sensitive contact information in open
              profiles or public comments. Share only what is needed to complete the errand through GoQuick chat
              and job details once a runner is matched.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="05" />
              <span>Unacceptable behaviour</span>
            </h2>
            <p className={bodyClass}>
              Courtesy and mutual respect are non-negotiable. We do not tolerate the following. Content may be
              removed and accounts suspended or banned:
            </p>
            <ul className={listClass}>
              <li>• Hatred or violence</li>
              <li>• Discrimination of any kind</li>
              <li>• Harassment or intimidation</li>
              <li>• Illegal activity or requests</li>
              <li>• Trolling, abuse, or bad-faith reviews</li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="06" />
              <span>Pricing and payments</span>
            </h2>
            <p className={bodyClass}>
              <strong className="text-[#0d2412]">No commission-only jobs.</strong> Sales or commission-based
              errands (pay only if you sell X) are not permitted and may be removed. Offers and budgets should
              cover the full agreed scope. Once accepted, that amount (plus any disclosed platform fees) is
              what you are obligated to pay.
            </p>
            <p className={bodyClass}>
              <strong className="text-[#0d2412]">Escrow, not cash on the street.</strong> GoQuick holds payment
              in escrow (or your funded wallet for business jobs) until the errand is completed per platform
              rules. Off-platform cash deals to bypass escrow are not supported and may lead to account action.
            </p>
            <p className={bodyClass}>
              <strong className="text-[#0d2412]">Supported payment methods.</strong> Pay through the methods
              available in the GoQuick app or web (cards, bank channels, and wallet top-ups as offered). Do not
              ask runners or requesters to settle the full job fee outside GoQuick.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="07" />
              <span>User eligibility</span>
            </h2>
            <p className={bodyClass}>
              All GoQuick users must be <strong className="text-[#0d2412]">18 years or older</strong> and able
              to enter a binding contract. We may request proof of age or identity. Runners must also complete
              any verification steps required before accepting paid jobs.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>
              <SectionNum n="08" />
              <span>Reporting and enforcement</span>
            </h2>
            <p className={bodyClass}>
              If something feels wrong (unsafe behaviour, fraud, prohibited goods, or guideline breaches),
              contact us. We may remove content, hold funds under dispute rules, suspend accounts, or involve
              authorities when required. These guidelines sit alongside our{" "}
              <Link href="/terms" className={linkClass}>
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className={linkClass}>
                Privacy Policy
              </Link>
              .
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
