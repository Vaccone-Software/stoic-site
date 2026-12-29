// Stoic's DocC reference. Only Xcode can build it, so Stoic's own workflow
// does, for each release, and publishes it on that repository's GitHub Pages.
// The site serves those files under /docs.
import { cache } from "react";
import { get, hour } from "./fetch";

const sources = [
  "https://vaccone-software.github.io/stoic",
  // The last one this repository built, until Stoic publishes its own.
  "https://vaccone-software.github.io/stoic-site/docs",
];

/** Where the reference is published. */
export const referenceSource = cache(async (): Promise<string> => {
  for (const source of sources) {
    const response = await fetch(`${source}/metadata.json`, { next: { revalidate: hour } });
    if (response.ok) return source;
    if (response.status !== 404) throw new Error(`${source} answered ${response.status}.`);
  }
  throw new Error("Stoic's reference is published nowhere.");
});

/** Every page of the reference: `/documentation/stoic/…`. */
export async function referencePages(): Promise<string[]> {
  const index = await get(`${await referenceSource()}/index/index.json`, hour);
  const pages = new Set<string>();
  JSON.parse(await index.text(), (key, value) => {
    if (key === "path") pages.add(value);
    return value;
  });
  if (pages.size === 0) throw new Error("The reference's index lists no pages.");
  return [...pages].sort();
}
