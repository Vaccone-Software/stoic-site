// Downloads the newest Stoic release's files into .stoic when the build has no
// checkout to read: no STOIC_DIR and no ../stoic beside this site. That is the
// case on Vercel, which clones this repository alone. The release, not main,
// so the guide, the design notes and the version describe one Stoic. Runs
// before `next build`.
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { downloadedStoic, downloadedTag, publishedReleases, repository, stoicDir } from "../lib/stoic";

const target = downloadedStoic();

async function download(tag: string) {
  const url = `https://codeload.github.com/${repository}/tar.gz/refs/tags/${encodeURIComponent(tag)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Cannot download ${url}: ${response.status} ${response.statusText}`);
  const archive = join(process.cwd(), ".stoic.tgz");
  await Bun.write(archive, response);
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  const tar = Bun.spawnSync(["tar", "-xzf", archive, "-C", target, "--strip-components=1"]);
  await rm(archive);
  if (tar.exitCode !== 0) throw new Error(`Cannot unpack Stoic: ${tar.stderr.toString()}`);
  await writeFile(downloadedTag(), `${tag}\n`);
}

if (stoicDir() !== target) {
  console.log(`Stoic: using ${stoicDir()}`);
} else {
  const [newest] = await publishedReleases();
  if (!newest) throw new Error(`${repository} has no published release to build the site from.`);
  const tag = newest.tag_name;
  const have = existsSync(downloadedTag()) ? (await readFile(downloadedTag(), "utf8")).trim() : undefined;
  if (have !== tag) await download(tag);
  console.log(`Stoic: ${tag} is in ${target}`);
}
