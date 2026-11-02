import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { canonical } from "@/content/search";
import { loadContracts, stoicDir } from "@/lib/stoic";

// The library's own llms.txt, the one its agents read, served where a
// model looking for Stoic would ask for it, with the site's pages after it.
export const dynamic = "force-static";

export async function GET() {
  const [library, contracts] = await Promise.all([
    readFile(resolve(stoicDir(), "llms.txt"), "utf8"),
    loadContracts(),
  ]);
  const site = [
    "",
    "## On the site",
    "",
    `- [Adopting Stoic](${canonical("/adopting/")}): adopting it in an existing app, one call site at a time`,
    `- [Design](${canonical("/design/")}): the principles and the architecture`,
    ...contracts.map(
      (contract) =>
        `- [${contract.number} · ${contract.title}](${canonical(`/design/${contract.slug}/`)})`
    ),
    `- [Reference](${canonical("/docs/documentation/stoic/")}): every symbol`,
    `- [Changelog](${canonical("/changelog/")})`,
    "",
  ];
  return new Response(`${library.trimEnd()}\n${site.join("\n")}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
