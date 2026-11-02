import { Mosaic } from "@/components/Mosaic";
import { SiteHeader } from "@/components/SiteHeader";
import { plateById, site } from "@/content/site";
import { search } from "@/content/search";
import { JsonLd, library, maker, pageMetadata } from "@/lib/seo";
import { loadVersion } from "@/lib/stoic";

export const metadata = pageMetadata({ path: "/", ...search.home, absolute: true });

export default async function Home() {
  const version = await loadVersion();
  // Plain objects: a client component cannot be handed the schema's classes.
  const tiles = site.mosaic.tiles.map((tile) => ({
    id: tile.id,
    name: tile.name,
    row: tile.row,
    column: tile.column,
    rows: tile.rows,
    columns: tile.columns,
    plate: tile.plate,
    invert: plateById(tile.plate).invert,
    crop: tile.crop,
    what: tile.what,
    use: tile.use,
    failure: tile.failure,
    recovery: tile.recovery,
  }));
  return (
    <>
      <JsonLd
        nodes={[
          library(version),
          {
            "@type": "WebSite",
            "@id": "https://stoic.vaccone.software/#site",
            name: "Stoic",
            url: "https://stoic.vaccone.software/",
            publisher: { "@id": maker["@id"] },
          },
          maker,
        ]}
      />
      {/* The page is the whole floor, under the header; the credits are their own page. */}
      <div className="flex min-h-svh flex-col">
        <div className="border-b border-rule">
          <div className="mx-auto w-full max-w-[1180px] px-5 py-5 md:px-10 lg:px-12">
            <SiteHeader />
          </div>
        </div>
        <main className="flex flex-1 flex-col">
          <Mosaic
            rows={site.mosaic.rows}
            columns={site.mosaic.columns}
            seal={site.mosaic.seal}
            tiles={tiles}
            motto={site.seal.motto}
            summary={site.seal.summary}
            emphasis={site.seal.emphasis}
            repository={site.repository}
            version={version}
          />
        </main>
      </div>
    </>
  );
}
