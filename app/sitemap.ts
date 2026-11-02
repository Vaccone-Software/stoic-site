import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { canonical } from "@/content/search";
import { loadContracts } from "@/lib/stoic";

export const dynamic = "force-static";

// Every page, at its canonical address, and every page of the DocC
// reference the build carries: a symbol's page is where a search for the
// symbol should land. The reference is in public/docs only on a build
// served from the domain root (scripts/fetch-docs.ts), which is the one
// whose addresses are canonical.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const contracts = await loadContracts();
  const pages = [
    "/",
    "/adopting/",
    "/design/",
    ...contracts.map((contract) => `/design/${contract.slug}/`),
    "/changelog/",
    "/credits/",
  ];
  return [...pages, ...(await referencePages())].map((path) => ({
    url: canonical(path),
  }));
}

async function referencePages(): Promise<string[]> {
  const root = join(process.cwd(), "public", "docs");
  const documentation = join(root, "documentation");
  if (!existsSync(documentation)) return [];
  const files = await readdir(documentation, { recursive: true });
  return files
    .filter((file) => file === "index.html" || file.endsWith("/index.html"))
    .map((file) => `/docs/documentation/${file.slice(0, -"index.html".length)}`)
    .sort();
}
