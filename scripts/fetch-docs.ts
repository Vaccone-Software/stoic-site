// Adds Stoic's DocC reference to the site: unpacks it into public/docs before
// `next build`, so Next copies it into the export like any other static file,
// and gives every page the site's header, so there is a way back from it.
// (Vercel collects the build output inside `next build`, so files added to
// out/ afterwards would not deploy.)
//
// The reference needs Xcode 27 to build, so GitHub Actions builds it, once for
// each address the site is served at. The GitHub Pages build (base path
// /stoic-site) names its copy in DOCS_ARCHIVE. A build served from the domain
// root (Vercel) downloads docs-root.tgz, which that workflow publishes on
// GitHub Pages.
//
// No reference, no build: Vercel rebuilds with nobody watching, and a deploy
// without /docs would replace a good one.
import { Glob } from "bun";
import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { docsHeaderCss, docsIndex, withSiteHeader } from "../lib/docs-header";
import { basePath } from "../lib/paths";

const root = process.cwd();
const docs = join(root, "public", "docs");
const url = "https://vaccone-software.github.io/stoic-site/docs-root.tgz";

async function unpack(archive: string) {
  await mkdir(docs, { recursive: true });
  const tar = Bun.spawnSync(["tar", "-xzf", archive, "-C", docs]);
  if (tar.exitCode !== 0) {
    await rm(docs, { recursive: true, force: true });
    throw new Error(`Docs: cannot unpack ${archive}: ${tar.stderr.toString()}`);
  }
  console.log(`Docs: unpacked ${archive} into public/docs`);
}

async function download() {
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Docs: cannot download ${url}: ${response.status} ${response.statusText}`);
  const archive = join(root, ".docs-root.tgz");
  await Bun.write(archive, response);
  try {
    await unpack(archive);
  } finally {
    await rm(archive);
  }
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

const archive = process.env.DOCS_ARCHIVE;
if (archive) {
  await rm(docs, { recursive: true, force: true });
  await unpack(archive);
  await dress();
} else if (basePath) {
  console.log("Docs: a base path and no DOCS_ARCHIVE, so /docs is left out of this build");
} else {
  if (existsSync(docs)) console.log("Docs: already in public/docs");
  else await download();
  await dress();
}
