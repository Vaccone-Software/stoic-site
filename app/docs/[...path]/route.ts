import { canonical } from "@/content/search";
import { withSiteHeader } from "@/lib/docs-header";
import { hour } from "@/lib/fetch";
import { referenceSource } from "@/lib/reference";

// Kept like the site's pages: made when first asked for, and again after an hour.
export const dynamic = "force-static";
export const generateStaticParams = () => [];

export async function GET(_: Request, { params }: RouteContext<"/docs/[...path]">) {
  const path = (await params).path.join("/");
  const isFile = /\.(?:css|ico|jpg|js|json|png|svg)$/.test(path);
  const source = await referenceSource();
  const ask = (path: string) => fetch(`${source}/${path}`, { next: { revalidate: hour } });
  const answer = await ask(isFile ? path : `${path}/`);
  // A page from before an update still names the scripts and styles it came
  // with. Throwing keeps the copy the site has of them.
  if (!answer.ok && (answer.status !== 404 || /^(?:css|js)\//.test(path)))
    throw new Error(`${answer.url} answered ${answer.status}.`);
  const type = answer.headers.get("Content-Type") ?? "";
  if (answer.ok && type.startsWith("text/html") === isFile) throw new Error(`${answer.url} answered with ${type}.`);
  const headers = { "Content-Type": type };
  if (isFile) return new Response(await answer.arrayBuffer(), { status: answer.status, headers });

  // Every page is the same file, which reads its address and says when there
  // is nothing there.
  const page = answer.ok ? answer : await ask("documentation/stoic/");
  if (!page.ok) throw new Error(`${page.url} answered ${page.status}.`);
  const html = (await page.text()).replaceAll(`"${new URL(source).pathname}/`, '"/docs/');
  return new Response(withSiteHeader(html, answer.ok ? canonical(`/docs/${path}/`) : undefined), {
    status: answer.status,
    headers,
  });
}
