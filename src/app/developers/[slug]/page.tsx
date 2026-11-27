import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeveloperDocsShell } from "@/components/DeveloperDocsShell";
import { JsonLd } from "@/components/JsonLd";
import {
  DOC_NAV,
  getAdjacentDocs,
  getDocSection,
  getDocSlugs,
} from "@/lib/developer-docs";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getDocSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const section = getDocSection(slug);
  if (!section) {
    return pageMetadata({
      title: "Developer Docs",
      description: "GoQuick Partner API documentation.",
      path: "/developers",
    });
  }

  return pageMetadata({
    title: `${section.title} | Developer Docs`,
    description: section.description,
    path: `/developers/${section.slug}`,
  });
}

export default async function DeveloperDocSectionPage({ params }: PageProps) {
  const { slug } = await params;
  const section = getDocSection(slug);
  if (!section) notFound();

  const { prev, next } = getAdjacentDocs(slug);
  const navTitle = DOC_NAV.find((item) => item.slug === slug)?.title ?? section.title;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Developer Docs", path: "/developers/introduction" },
          { name: navTitle, path: `/developers/${slug}` },
        ])}
      />
      <DeveloperDocsShell
        section={section}
        prev={prev ? { slug: prev.slug, title: prev.title } : null}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
    </>
  );
}
