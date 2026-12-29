import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Doc, DocPage } from "@/components/DocPage";
import { search } from "@/content/search";
import { JsonLd, article, breadcrumbs, maker, pageMetadata } from "@/lib/seo";
import {
  contractBySlug,
  loadContracts,
  renderDoc,
  type Contract,
} from "@/lib/stoic";

type Params = { params: Promise<{ slug: string }> };

// The ones to make ahead; a contract a later release adds is made when it is
// first asked for.
export async function generateStaticParams() {
  return (await loadContracts()).map(({ slug }) => ({ slug }));
}

/** A contract in a search's words: its entry in content/search, or, for a
    contract the library added since, its own title and the summary cut at
    a sentence or a word so the result is never cut mid-word. */
function described(contract: Contract) {
  const entry = search.contracts[contract.slug];
  if (entry) return entry;
  const sentences = contract.summary.match(/[^.!?]+[.!?]+/g) ?? [contract.summary];
  let description = "";
  for (const sentence of sentences) {
    if ((description + sentence).trim().length > 160) break;
    description += sentence;
  }
  description ||= `${contract.summary.slice(0, 157).replace(/\s+\S*$/, "")}…`;
  return {
    title: `${contract.title} in Swift: Design Contract ${contract.number}`,
    description: description.trim(),
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { contract } = (await contractBySlug((await params).slug)) ?? notFound();
  return pageMetadata({ path: `/design/${contract.slug}/`, ...described(contract) });
}

function Neighbour({
  contract,
  label,
  align,
}: {
  contract: Contract | undefined;
  label: string;
  align: "left" | "right";
}) {
  if (!contract) return <span />;
  return (
    <Link
      href={`/design/${contract.slug}/`}
      className={`group grid min-w-0 gap-1 border-t border-rule-strong pt-3 hover:border-accent ${
        align === "right" ? "text-right sm:col-start-2" : ""
      }`}
    >
      <span className="font-mono text-xs text-dim">
        {align === "left" ? "← " : ""}
        {label} · {contract.number}
        {align === "right" ? " →" : ""}
      </span>
      <span className="text-[1.2rem] leading-tight text-print group-hover:text-accent">
        {contract.title}
      </span>
    </Link>
  );
}

export default async function ContractPage({ params }: Params) {
  const { slug } = await params;
  const { contract, previous, next } = (await contractBySlug(slug)) ?? notFound();
  const { html, headings } = await renderDoc(`design/${slug}.md`);
  return (
    <DocPage
      head={
        <JsonLd
          nodes={[
            article(
              `/design/${contract.slug}/`,
              described(contract).title,
              described(contract).description
            ),
            breadcrumbs([
              { name: "Stoic", path: "/" },
              { name: "Design", path: "/design/" },
              { name: contract.title, path: `/design/${contract.slug}/` },
            ]),
            maker,
          ]}
        />
      }
      current="design"
      eyebrow={`Contract ${contract.number}`}
      title={contract.title}
      toc={headings.filter((heading) => heading.depth === 2)}
    >
      <Doc html={html} />
      <nav
        aria-label="Contracts"
        className="mt-16 grid max-w-[72ch] gap-6 sm:grid-cols-2"
      >
        <Neighbour contract={previous} label="Previous" align="left" />
        <Neighbour contract={next} label="Next" align="right" />
      </nav>
      <p className="mt-8 font-mono text-xs">
        <Link href="/design/" className="text-accent hover:underline">
          All contracts
        </Link>
      </p>
    </DocPage>
  );
}
