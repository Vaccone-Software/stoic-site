// Reads every page of the built site from its server and checks that every
// internal link and asset answers, and that every #fragment names an id on its
// page. Pages of the DocC reference are only asked for: their links are drawn
// by its renderer.
//
//   bun run build && bun run links
import { serve } from "./serve";

const { origin, stop } = await serve();
const problems = new Set<string>();
const pages = new Map<string, Promise<Set<string>>>();
let links = 0;

/** The ids on a page, once it and all it links to have been checked. */
const visit = (path: string, from: string) => {
  let page = pages.get(path);
  if (!page) pages.set(path, (page = read(path, from)));
  return page;
};

async function read(path: string, from: string): Promise<Set<string>> {
  const ids = new Set<string>();
  const response = await fetch(origin + path);
  if (!response.ok) problems.add(`${from}: ${path} answered ${response.status}`);
  if (path.startsWith("/docs/") || !response.headers.get("Content-Type")?.startsWith("text/html")) {
    await response.body?.cancel();
    return ids;
  }
  const found: string[] = [];
  await new HTMLRewriter()
    .on("a[href], link[href], script[src], img[src], source[src]", {
      element: (element) => void found.push((element.getAttribute("href") ?? element.getAttribute("src"))!),
    })
    .on("[id]", { element: (element) => void ids.add(element.getAttribute("id")!) })
    .transform(response)
    .text();
  for (const raw of found) {
    const url = new URL(raw, origin + path);
    if (url.origin !== origin) continue;
    links++;
    const target = visit(url.pathname, path);
    const fragment = decodeURIComponent(url.hash.slice(1));
    checks.push(
      target.then((ids) => {
        if (fragment && !ids.has(fragment)) problems.add(`${path}: ${raw} names #${fragment}, which is not there`);
      })
    );
  }
  return ids;
}

const checks: Promise<void>[] = [];
await visit("/", "start");
const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
for (const [, path] of sitemap.matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g))
  if (!path!.startsWith("/docs/")) await visit(path!, "sitemap.xml");
for (let done = 0; done < checks.length; done++) await checks[done];
stop();

console.log(`${pages.size} addresses, ${links} internal links checked.`);
if (problems.size > 0) {
  console.error([...problems].join("\n"));
  process.exit(1);
}
