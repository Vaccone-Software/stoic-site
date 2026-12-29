import { cache } from "react";
import { Schema } from "effect";
import { hour, day, get } from "./fetch";
import { inlineText, renderMarkdown, type Rendered } from "./markdown";

// Everything the site says about the library comes from its newest published
// release on GitHub, read as the pages are made and again once an hour
// (lib/fetch). What is wrong or out of reach throws, and Next goes on serving
// the page it last made: one from nothing would be worse than an old one.

export const repository = "Vaccone-Software/stoic";
const repositoryUrl = `https://github.com/${repository}`;
const api = `https://api.github.com/repos/${repository}`;

/** A file of the newest release. Its tag never moves, so it is asked for once a day. */
export async function readStoic(path: string): Promise<string> {
  const tag = await loadVersion();
  return (await get(`https://raw.githubusercontent.com/${repository}/${tag}/${path}`, day)).text();
}

/**
 * Where a link written in one of the library's Markdown files should go: the
 * pages that exist here, else the file on GitHub, as it is in the release.
 */
function rewriteHref(href: string, from: string, tag: string, slugs: ReadonlySet<string>): string {
  if (href.startsWith("#")) return href;
  const files = `${repositoryUrl}/blob/${tag}/`;
  const url = new URL(href, files + from);
  if (!url.href.startsWith(files)) return url.href;
  const path = url.href.slice(files.length, url.href.length - url.hash.length);
  if (path === "DESIGN.md") return `/design/${url.hash}`;
  if (path === "docs/Adopting.md") return `/adopting/${url.hash}`;
  const slug = /^design\/(.+)\.md$/.exec(path)?.[1];
  return slug && slugs.has(slug) ? `/design/${slug}/${url.hash}` : url.href;
}

/** A Markdown file of the library, as HTML, with the site's links. */
export async function renderDoc(path: string): Promise<Rendered> {
  const [file, contracts, tag] = await Promise.all([readStoic(path), loadContracts(), loadVersion()]);
  // A hand-written "Contents" list repeats the page's own table of contents.
  const source = file.replace(/^## Contents\n[\s\S]*?(?=^## )/m, "");
  if (source.trim() === "") throw new Error(`${path} of Stoic ${tag} is empty.`);
  const slugs = new Set(contracts.map((contract) => contract.slug));
  return renderMarkdown(source, {
    rewriteHref: (href) => rewriteHref(href, path, tag, slugs),
    rewriteSrc: (src) => new URL(src, `https://raw.githubusercontent.com/${repository}/${tag}/${path}`).href,
    dropTitle: true,
  });
}

// MARK: Contracts

/** One design contract: `design/NN-name.md`. */
export class Contract extends Schema.Class<Contract>("Contract")({
  /** The filename without `.md`, and the page's address. */
  slug: Schema.String.check(Schema.isPattern(/^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/)),
  /** The two-digit number, as written. */
  number: Schema.String.check(Schema.isPattern(/^\d{2}$/)),
  title: Schema.NonEmptyString,
  /** The contract's first paragraph, as plain text. */
  summary: Schema.NonEmptyString,
}) {}

const Contracts = Schema.NonEmptyArray(Contract);

async function readContract(file: string): Promise<unknown> {
  const slug = file.replace(/\.md$/, "");
  const source = await readStoic(`design/${file}`);
  const [heading = "", ...lines] = source.replace(/^\s+/, "").split("\n");
  const title = /^#\s+(\d{2})\s+·\s+(.+?)\s*$/.exec(heading);
  if (!title)
    throw new Error(
      `design/${file} must open with "# NN · Title"; it opens with "${heading}".`
    );
  const paragraph: string[] = [];
  const start = lines.findIndex((line) => line.trim() !== "");
  for (const line of start < 0 ? [] : lines.slice(start)) {
    if (line.trim() === "") break;
    paragraph.push(line.trim());
  }
  return {
    slug,
    number: title[1],
    title: inlineText(title[2]!),
    summary: inlineText(paragraph.join(" ")),
  };
}

const Files = Schema.Array(Schema.Struct({ name: Schema.String }));

/** Every contract in the release's `design/`, in number order. */
export const loadContracts = cache(async (): Promise<readonly Contract[]> => {
  const list = await get(`${api}/contents/design?ref=${await loadVersion()}`, day);
  const files = Schema.decodeUnknownSync(Files)(await list.json())
    .map(({ name }) => name)
    .filter((name) => /^\d{2}-.+\.md$/.test(name))
    .sort();
  return Schema.decodeUnknownSync(Contracts)(await Promise.all(files.map(readContract)));
});

/** The contract at an address, or none, with the ones either side of it. */
export async function contractBySlug(slug: string) {
  const all = await loadContracts();
  const index = all.findIndex((contract) => contract.slug === slug);
  if (index < 0) return undefined;
  return { contract: all[index]!, previous: all[index - 1], next: all[index + 1] };
}

// MARK: Releases

/** The parts of a GitHub release the changelog shows. */
export class Release extends Schema.Class<Release>("Release")({
  tag_name: Schema.NonEmptyString,
  name: Schema.NullOr(Schema.String),
  html_url: Schema.NonEmptyString,
  published_at: Schema.NullOr(Schema.String),
  prerelease: Schema.Boolean,
  draft: Schema.Boolean,
  body: Schema.NullOr(Schema.String),
}) {}

const Releases = Schema.NonEmptyArray(Release);

/**
 * The published releases, pre-releases included, newest first. Every page
 * shares this one call an hour. GitHub's feed of releases has no hourly limit,
 * but it lists a tag before its release is out.
 */
const publishedReleases = cache(async (): Promise<readonly Release[]> => {
  const response = await get(`${api}/releases?per_page=100`, hour);
  return Schema.decodeUnknownSync(Releases)(await response.json())
    .filter((release) => !release.draft && release.published_at !== null)
    .sort((a, b) => b.published_at!.localeCompare(a.published_at!));
});

/** The published releases with their notes rendered. */
export const loadReleases = async () =>
  Promise.all(
    (await publishedReleases()).map(async (release) => {
      const id = `release-${release.tag_name.replace(/[^A-Za-z0-9._-]+/g, "-")}`;
      const { html } = await renderMarkdown(release.body ?? "", {
        // Notes are written on GitHub, where links are already absolute.
        rewriteHref: (href) => href,
        rewriteSrc: (src) => src,
        idPrefix: id,
        headingOffset: 1,
      });
      return {
        tag: release.tag_name,
        id,
        name: release.name || release.tag_name,
        url: release.html_url,
        /** `YYYY-MM-DD`, in UTC. */
        date: release.published_at!.slice(0, 10),
        prerelease: release.prerelease,
        html,
      };
    })
  );

/** The version Stoic is at: its newest release's tag, which `Package.swift` consumers write after `from:`. */
export async function loadVersion(): Promise<string> {
  const tag = (await publishedReleases())[0]?.tag_name;
  if (!tag || !/^\d+\.\d+\.\d+$/.test(tag))
    throw new Error(`The newest release of ${repository} is tagged "${tag}", which is not a version.`);
  return tag;
}
