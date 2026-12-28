// Adds Stoic's DocC reference to the site: unpacks it into public/docs before
// `next build`, so Next copies it into the export like any other static file,
// and gives every page the site's header, so there is a way back from it.
// (Vercel collects the build output inside `next build`, so files added to
// out/ afterwards would not deploy.)
//
// The reference needs Xcode 27 to build, so it is built with the library and
// attached to its release as docs-root.tgz. This takes it from the newest
// release that has one.
//
// No reference, no build: Vercel builds with nobody watching, and a deploy
// without /docs would replace a good one.
import { Glob } from "bun";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { docsHeaderCss, docsIndex, withSiteHeader } from "../lib/docs-header";
import { publishedReleases, repository } from "../lib/stoic";

const root = process.cwd();
const docs = join(root, "public", "docs");
const asset = "docs-root.tgz";

// The last reference this site's own workflow built, from the library's main,
// when it still published to GitHub Pages. Only for as long as no release has
// the asset; delete it once one does.
const beforeAssets = "https://vaccone-software.github.io/stoic-site/docs-root.tgz";

async function newestReference(): Promise<string> {
  const releases = await publishedReleases();
  for (const release of releases) {
    const url = release.assets.find(({ name }) => name === asset)?.browser_download_url;
    if (!url) continue;
    if (release !== releases[0])
      console.warn(
        `Docs: ${releases[0]!.tag_name} has no ${asset}, so /docs describes ${release.tag_name}, the newest release that has one`
      );
    return url;
  }
  console.warn(`Docs: no release of ${repository} has ${asset} yet; using the last one published on GitHub Pages`);
  return beforeAssets;
}

async function download(url: string) {
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Docs: cannot download ${url}: ${response.status} ${response.statusText}`);
  const archive = join(root, ".docs-root.tgz");
  await Bun.write(archive, response);
  await rm(docs, { recursive: true, force: true });
  await mkdir(docs, { recursive: true });
  const tar = Bun.spawnSync(["tar", "-xzf", archive, "-C", docs]);
  await rm(archive);
  if (tar.exitCode !== 0) {
    await rm(docs, { recursive: true, force: true });
    throw new Error(`Docs: cannot unpack ${url}: ${tar.stderr.toString()}`);
  }
  console.log(`Docs: public/docs is ${url}`);
}

/** The site's header and favicon, in place of DocC's. */
async function dress() {
  await Bun.write(join(docs, "site-header.css"), docsHeaderCss);
  await copyFile(join(root, "app", "favicon.ico"), join(docs, "favicon.ico"));
  await copyFile(join(root, "app", "icon.svg"), join(docs, "favicon.svg"));
  await Bun.write(join(docs, "index.html"), docsIndex);
  let pages = 0;
  for await (const name of new Glob("*/**/*.html").scan(docs)) {
    const file = Bun.file(join(docs, name));
    await Bun.write(file, withSiteHeader(await file.text()));
    pages++;
  }
  if (pages === 0) throw new Error("Docs: the reference has no pages");
  console.log(`Docs: the site's header is on ${pages} pages`);
}

await download(await newestReference());
await dress();
