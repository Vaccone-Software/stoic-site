# stoic-site

The website for [Stoic](https://github.com/Vaccone-Software/stoic), robustness primitives for Swift apps.

A Next.js site, built with Bun and served at [stoic.vaccone.software](https://stoic.vaccone.software/) by Vercel. It lives apart from the library so that apps depending on Stoic never download the site's images and tooling.

## Working on it

```sh
bun install
bun run dev            # http://localhost:3000
bun run build
bun run start          # serves the build
bun run shots          # photographs every page at phone, tablet, laptop and wide sizes
bun run links          # checks every internal link and #fragment of the build
```

`bun run docc-plates ../stoic/Sources/Stoic/Stoic.docc/Resources` reprints the plates for the guide chapters in Stoic's DocC catalog, as 1-bit PNGs.

`bun run shots` also fails on console errors and on anything wider than the page, and checks that the site's header is on the DocC reference and stays there from page to page, and the home page's mosaic: that the seal is never cut off or moved (at the photographed sizes and a sweep of others), that no tile label is clipped, that hovering a tile reads it, and that on a phone a tap opens it in place. Look at the screenshots in `screenshots/` before calling a visual change done.

## How it is put together

- `content/site.ts`: everything the pages say, declared with Effect Schema and decoded at build time. Bad content fails the build.
- `lib/stoic.ts`: reads the library's newest published release from GitHub, pre-releases included: its notes for `/changelog/`, its tag for the version, and the Markdown at that tag (`docs/Adopting.md`, `DESIGN.md`, `design/*.md`, `llms.txt`). Links inside the Markdown are rewritten to this site's routes or to GitHub.
- `lib/markdown.ts`, `lib/highlight.ts`: Markdown to HTML with `marked`, GitHub heading ids, and code highlighted with `shiki` in a theme drawn from the palette.
- `app/adopting`, `app/design`, `app/changelog`, `app/not-found.tsx`: the reading pages, framed by `components/DocPage.tsx`; the header and footer are shared with the landing page.
- `lib/plates.ts`: the plate renderer: an engraving printed in two colours as live static, set in an arched marble niche (the DocC plates and icons) or cropped to fill a tile (the home page).
- `lib/mosaic.ts`: the home page's geometry as pure functions: the jittered floor, the gold inlay along each seam, a mended crack, and the seeded failure sequence (seed 0x5EED).
- `components/Mosaic.tsx`: the home page, a client component: tiles of live static (only tiles that are on screen are printed; a still frame for reduced motion; only the tile in hand if the machine is slow), the failure sequence, the legend and, on a phone, the two-column grid where a tap opens a tile. `content/site.ts` holds the tiles, and the build fails if they leave a hole in the floor or crop outside their plate.
- `public/plates/`: the images, credited under "Image credits" in the footer of the home page. All are public domain or CC0 except one, which its source licenses CC BY-SA 4.0 (see `content/site.ts`). Crops in `content/site.ts` are in each image's pixels, so replacing an image with one of another size means updating its `width` and `height`.
- `/docs`: Stoic's DocC reference, which only Xcode can build. Stoic's `.github/workflows/docs.yml` builds it for each release and publishes it on that repository's GitHub Pages; `app/docs` serves it from there with the site's header (`lib/docs-header.ts`), since DocC has no way back to the site of its own. `lib/nav.ts` is the navigation both headers share. Until Stoic's Pages exist, `lib/reference.ts` falls back to the last reference this repository published on its own; once they do, delete that address and this repository's Pages.

## Staying current

Every page is made ahead and kept. An hour after it was made, the next visit still gets it, and has it made again from the newest release. So a release reaches the site within an hour or so, page by page, with no build here. If GitHub does not answer, or answers with something the site cannot read, the last good page stays and the next visit tries again.

GitHub allows an address 60 API calls an hour. All pages together make one an hour, for the releases, and one a day, for the list of contracts. `GITHUB_TOKEN` lifts the limit where it is set (the checks do), and is not needed.

Vercel deploys every push to `main`. `.github/workflows/check.yml` lints, builds, typechecks and checks links on pushes and pull requests.

## Style

Lamp black and bone, one accent (verdigris). Text says plainly what Stoic does; the myths stay in the art and the captions. Static only inside the plates; the ground is always flat.
