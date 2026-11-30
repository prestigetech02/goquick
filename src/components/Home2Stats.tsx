"use client";

import { useEffect, useRef, useState } from "react";

type Stat = {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  label: string;
  icon?: "star";
};

const STATS: Stat[] = [
  { value: 100, suffix: "+", label: "Errands processed" },
  { value: 300, suffix: "+", label: "Active runners" },
  { value: 4.9, decimals: 1, icon: "star", label: "Rating platform-wide" },
  { value: 24, suffix: "/7", label: "Support" },
];

const DURATION_MS = 1600;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function formatValue(value: number, decimals = 0) {
  if (decimals > 0) return value.toFixed(decimals);
  return Math.round(value).toLocaleString("en-NG");
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2.5l2.9 6.1 6.6.7-4.9 4.5 1.4 6.5L12 16.8 5.999 20.3l1.4-6.5-4.9-4.5 6.6-.7L12 2.5z" />
    </svg>
  );
}

function StatItem({
  stat,
  active,
}: {
  stat: Stat;
  active: boolean;
}) {
  const [num, setNum] = useState(
    formatValue(0, stat.decimals ?? 0),
  );
  const [showPlus, setShowPlus] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;

    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      setNum(formatValue(easeOutCubic(t) * stat.value, stat.decimals ?? 0));
      if (t >= 1) setShowPlus(true);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, stat]);

  const ariaValue = `${stat.prefix ?? ""}${formatValue(stat.value, stat.decimals ?? 0)}${
    stat.icon === "star" ? " stars" : (stat.suffix ?? "")
  }`;

  return (
    <div className="flex flex-col items-center px-3 py-2 text-center sm:px-4">
      <p
        className="inline-flex items-center justify-center gap-1 font-montserrat text-3xl font-black tracking-tight text-[#308030] tabular-nums sm:text-4xl lg:text-[2.75rem]"
        aria-label={`${ariaValue} ${stat.label}`}
      >
        <span>
          {stat.prefix ?? ""}
          {num}
          {stat.suffix === "+" ? (showPlus ? "+" : "") : (stat.suffix ?? "")}
        </span>
        {stat.icon === "star" ? (
          <StarIcon className="h-[0.72em] w-[0.72em] shrink-0 text-[#dbab29]" />
        ) : null}
      </p>
      <p className="mt-2 whitespace-nowrap font-montserrat text-xs font-extrabold uppercase tracking-[0.12em] text-[#0d2412]/65 sm:text-sm sm:tracking-[0.1em]">
        {stat.label}
      </p>
    </div>
  );
}

export function Home2Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#e8f4ea] text-[#0d2412]"
      aria-label="GoQuick platform stats"
    >
      <div className="site-container py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4 lg:gap-4">
          {STATS.map((stat) => (
            <StatItem key={stat.label} stat={stat} active={active} />
          ))}
        </div>
      </div>
    </section>
  );
}
