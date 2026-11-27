"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DOC_NAV, type DocBlock, type DocSection } from "@/lib/developer-docs";

function groupNav() {
  const groups: { title: string; items: typeof DOC_NAV }[] = [];
  for (const item of DOC_NAV) {
    const existing = groups.find((g) => g.title === item.group);
    if (existing) existing.items.push(item);
    else groups.push({ title: item.group, items: [item] });
  }
  return groups;
}

function DocBlocks({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        if (block.type === "p") {
          return (
            <p
              key={key}
              className="font-montserrat text-sm font-semibold leading-relaxed text-[#0d2412]/80 sm:text-[0.95rem]"
            >
              {block.text}
            </p>
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const ListTag = block.type === "ol" ? "ol" : "ul";
          return (
            <ListTag
              key={key}
              className={`space-y-2 font-montserrat text-sm font-semibold leading-relaxed text-[#0d2412]/80 sm:text-[0.95rem] ${
                block.type === "ol" ? "list-decimal pl-5" : ""
              }`}
            >
              {block.items.map((item) => (
                <li key={item} className={block.type === "ul" ? "flex gap-2" : "pl-1"}>
                  {block.type === "ul" ? (
                    <>
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#308030]" />
                      <span>{item}</span>
                    </>
                  ) : (
                    item
                  )}
                </li>
              ))}
            </ListTag>
          );
        }
        if (block.type === "code") {
          return (
            <pre
              key={key}
              className="overflow-x-auto rounded-xl border border-[#d7e5d9] bg-[#0d2412] p-4 font-mono text-[11px] font-semibold leading-relaxed text-[#ffe600] sm:text-xs"
            >
              <code>{block.code}</code>
            </pre>
          );
        }
        if (block.type === "callout") {
          return (
            <div
              key={key}
              className="rounded-xl border border-[#308030]/25 bg-[#e8f4ea] px-4 py-3 font-montserrat text-sm font-semibold text-[#0d2412]"
            >
              {block.text}
            </div>
          );
        }
        if (block.type === "endpoint") {
          return (
            <div
              key={key}
              className="rounded-xl border border-[#e5ece8] bg-[#f8fbf8] p-4"
            >
              <p className="font-mono text-xs font-bold text-[#0d2412] sm:text-sm">
                <span className="mr-2 inline-flex rounded-md bg-[#0d2412] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#ffe600]">
                  {block.method}
                </span>
                {block.path}
              </p>
              <p className="mt-2 font-montserrat text-sm font-semibold text-[#0d2412]/70">
                {block.note}
              </p>
            </div>
          );
        }
        return (
          <div key={key} className="overflow-x-auto rounded-xl border border-[#e5ece8]">
            <table className="min-w-full border-collapse text-left font-montserrat text-sm">
              <thead className="bg-[#f3f8f3]">
                <tr>
                  {block.headers.map((header) => (
                    <th
                      key={header}
                      className="border-b border-[#e5ece8] px-3 py-2.5 text-xs font-black uppercase tracking-wide text-[#308030]"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("|")} className="border-b border-[#e5ece8] last:border-0">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`${cell}-${cellIndex}`}
                        className="px-3 py-2.5 font-semibold text-[#0d2412]/80"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

function SidebarNav({
  activeSlug,
  onNavigate,
}: {
  activeSlug: string;
  onNavigate?: () => void;
}) {
  const groups = useMemo(() => groupNav(), []);

  return (
    <nav aria-label="Documentation" className="space-y-6">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 px-2 font-montserrat text-[11px] font-black uppercase tracking-[0.14em] text-[#0d2412]/45">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.slug === activeSlug;
              return (
                <li key={item.slug}>
                  <Link
                    href={`/developers/${item.slug}/`}
                    onClick={onNavigate}
                    className={`block rounded-lg px-2.5 py-2 font-montserrat text-sm font-semibold transition ${
                      active
                        ? "bg-[#e8f4ea] text-[#1b5c2a]"
                        : "text-[#0d2412]/70 hover:bg-[#f3f8f3] hover:text-[#0d2412]"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DeveloperDocsShell({
  section,
  prev,
  next,
}: {
  section: DocSection;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeSlug = section.slug;

  return (
    <div className="border-t border-[#d7e5d9] bg-white">
      <div className="flex min-h-[calc(100vh-4.5rem)] w-full">
        <aside className="sticky top-[4.5rem] hidden h-[calc(100vh-4.5rem)] w-64 shrink-0 overflow-y-auto border-r border-[#e5ece8] bg-[#fbfdfb] px-4 py-8 lg:block xl:w-72">
          <p className="mb-5 px-2 font-montserrat text-xs font-black uppercase tracking-[0.16em] text-[#308030]">
            Developer Docs
          </p>
          <SidebarNav activeSlug={activeSlug} />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="border-b border-[#e5ece8] bg-white px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d7e5d9] bg-[#f8fbf8] px-3 py-2 font-montserrat text-sm font-bold text-[#0d2412]"
              aria-expanded={mobileOpen}
            >
              <span aria-hidden>{mobileOpen ? "✕" : "☰"}</span>
              {mobileOpen ? "Close contents" : "Contents"}
            </button>
            {mobileOpen ? (
              <div className="mt-3 rounded-xl border border-[#e5ece8] bg-[#fbfdfb] p-3">
                <SidebarNav activeSlug={activeSlug} onNavigate={() => setMobileOpen(false)} />
              </div>
            ) : null}
          </div>

          <article className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            <p className="font-montserrat text-xs font-black uppercase tracking-[0.14em] text-[#308030]">
              Partner API
            </p>
            <h1 className="mt-2 font-montserrat text-3xl font-black tracking-tight text-[#0d2412] sm:text-4xl">
              {section.title}
            </h1>
            <p className="mt-3 max-w-2xl font-montserrat text-sm font-semibold leading-relaxed text-[#0d2412]/65 sm:text-base">
              {section.description}
            </p>

            <div className="mt-8 border-t border-[#e5ece8] pt-8">
              <DocBlocks blocks={section.blocks} />
            </div>

            <div className="mt-12 grid gap-3 border-t border-[#e5ece8] pt-6 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={`/developers/${prev.slug}/`}
                  className="rounded-xl border border-[#e5ece8] px-4 py-3 transition hover:border-[#308030]/40 hover:bg-[#f8fbf8]"
                >
                  <p className="font-montserrat text-[11px] font-black uppercase tracking-wide text-[#0d2412]/45">
                    Previous
                  </p>
                  <p className="mt-1 font-montserrat text-sm font-bold text-[#1b5c2a]">
                    ← {prev.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={`/developers/${next.slug}/`}
                  className="rounded-xl border border-[#e5ece8] px-4 py-3 text-right transition hover:border-[#308030]/40 hover:bg-[#f8fbf8]"
                >
                  <p className="font-montserrat text-[11px] font-black uppercase tracking-wide text-[#0d2412]/45">
                    Next
                  </p>
                  <p className="mt-1 font-montserrat text-sm font-bold text-[#1b5c2a]">
                    {next.title} →
                  </p>
                </Link>
              ) : null}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
