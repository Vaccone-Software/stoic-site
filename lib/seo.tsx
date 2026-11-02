import type { Metadata } from "next";
import { canonical, origin } from "@/content/search";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { asset, basePath } from "@/lib/paths";
import { repository } from "@/lib/stoic";

// What a page tells a search engine and a link preview, said one way for
// every page. Two builds serve the site: Vercel at the domain root, and
// GitHub Pages under /stoic-site. Each resolves its own images against the
// host that serves it (Next adds the base path), and both name the domain
// as canonical.

export const servedFrom = new URL(
  basePath ? "https://vaccone-software.github.io" : origin
);

// The one card every page unfurls as (app/opengraph-image.png). Next adds
// it only to pages that leave openGraph alone, and each page here says its
// own, so it is named again: under the base path, against the host serving
// this build.
const card = {
  url: asset("/opengraph-image.png"),
  width: 1200,
  height: 630,
  alt: readFileSync(
    join(process.cwd(), "app", "opengraph-image.alt.txt"),
    "utf8"
  ).trim(),
};

export function pageMetadata({
  path,
  title,
  description,
  absolute = false,
}: {
  path: string;
  title: string;
  description: string;
  /** The homepage's title stands alone, without " · Stoic". */
  absolute?: boolean;
}): Metadata {
  const url = canonical(path);
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: absolute ? title : `${title} · Stoic`,
      description,
      url,
      siteName: "Stoic",
      type: "website",
      locale: "en_US",
      images: [card],
    },
    twitter: {
      card: "summary_large_image",
      title: absolute ? title : `${title} · Stoic`,
      description,
      images: [card],
    },
  };
}

const makerId = `${origin}/#maker`;
const libraryId = `${origin}/#library`;

/** Who makes it, said once per page that names it. */
export const maker = {
  "@type": "Organization",
  "@id": makerId,
  name: "Vaccone Software",
  url: "https://www.vaccone.software/",
  sameAs: ["https://github.com/Vaccone-Software"],
};

/** The library, under one id, so every page that is about it points at
    the same thing: a Swift package, its source and its licence. */
export function library(version: string) {
  return {
    "@type": "SoftwareSourceCode",
    "@id": libraryId,
    name: "Stoic",
    description:
      "A Swift library for code that has to keep working: timeouts, retries, scopes, supervision, circuit breakers, validated data, crash-safe storage and deterministic tests.",
    url: `${origin}/`,
    codeRepository: `https://github.com/${repository}`,
    programmingLanguage: { "@type": "ComputerLanguage", name: "Swift" },
    runtimePlatform: "Swift 6.4, Apple platforms 27 or later",
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    ...(version ? { version } : {}),
    author: { "@id": makerId },
    sameAs: [
      `https://github.com/${repository}`,
      `https://swiftpackageindex.com/${repository}`,
    ],
  };
}

/** A reading page: the design, a contract, the adoption guide. */
export function article(path: string, headline: string, description: string) {
  return {
    "@type": "TechArticle",
    headline,
    description,
    url: canonical(path),
    mainEntityOfPage: canonical(path),
    inLanguage: "en",
    about: { "@id": libraryId },
    author: { "@id": makerId },
    publisher: { "@id": makerId },
  };
}

export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: canonical(crumb.path),
    })),
  };
}

/** One script tag's worth: several nodes in one graph. */
export function JsonLd({ nodes }: { nodes: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": nodes,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
