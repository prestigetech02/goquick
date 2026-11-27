import type { Metadata } from "next";
import { DeveloperDocsShell } from "@/components/DeveloperDocsShell";
import { JsonLd } from "@/components/JsonLd";
import { getAdjacentDocs, getDocSection } from "@/lib/developer-docs";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Developer Docs | Partner API",
  description:
    "Integrate GoQuick into your platform. Authenticate with organization API keys, create and track jobs, and receive signed webhooks.",
  path: "/developers",
});

export default function DevelopersIndexPage() {
  const section = getDocSection("introduction");
  if (!section) return null;

  const { next } = getAdjacentDocs("introduction");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Developer Docs", path: "/developers" },
        ])}
      />
      <DeveloperDocsShell
        section={section}
        prev={null}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
    </>
  );
}
