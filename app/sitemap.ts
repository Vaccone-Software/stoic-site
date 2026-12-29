import type { MetadataRoute } from "next";
import { canonical } from "@/content/search";
import { referencePages } from "@/lib/reference";
import { loadContracts } from "@/lib/stoic";

// Every page, at its canonical address, and every page of the DocC
// reference: a symbol's page is where a search for the symbol should land.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [contracts, reference] = await Promise.all([loadContracts(), referencePages()]);
  return [
    "/",
    "/adopting/",
    "/design/",
    ...contracts.map((contract) => `/design/${contract.slug}/`),
    "/changelog/",
    "/credits/",
    ...reference.map((path) => `/docs${path}/`),
  ].map((path) => ({ url: canonical(path) }));
}
