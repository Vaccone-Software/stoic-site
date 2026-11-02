import { Doc, DocPage } from "@/components/DocPage";
import { search } from "@/content/search";
import { JsonLd, article, breadcrumbs, maker, pageMetadata } from "@/lib/seo";
import { renderDoc } from "@/lib/stoic";

export const metadata = pageMetadata({ path: "/adopting/", ...search.adopting });

export default async function Adopting() {
  const { html, title, headings } = await renderDoc("docs/Adopting.md");
  return (
    <DocPage
      head={
        <JsonLd
          nodes={[
            article("/adopting/", search.adopting.title, search.adopting.description),
            breadcrumbs([
              { name: "Stoic", path: "/" },
              { name: "Adopting", path: "/adopting/" },
            ]),
            maker,
          ]}
        />
      }
      current="adopting"
      eyebrow="Adopting"
      title={title ?? "Adopting Stoic"}
      toc={headings.filter((heading) => heading.depth === 2)}
    >
      <Doc html={html} />
    </DocPage>
  );
}
