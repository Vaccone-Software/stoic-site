// The site's header on Stoic's DocC reference, which is built from the library
// and knows nothing of this site. app/docs writes it into every page as plain
// HTML, before the element DocC's renderer mounts on. The
// renderer replaces only that element as it moves between pages, so the header
// stays, and it is there before (or without) any JavaScript.
//
// The reference follows the reader's light or dark setting, or the one picked
// in its footer. DocC says which through `color-scheme` on the body, which
// light-dark() reads.
import { colours, markShapes, wordmark } from "@/lib/mark";
import { nav } from "@/lib/nav";

const css = `.site-header {
  --site-ground: light-dark(${colours.paper}, ${colours.ground});
  --site-print: light-dark(${colours.ink}, ${colours.print});
  --site-dim: light-dark(#5b5346, #9b917e);
  --site-rule: light-dark(rgb(27 24 19 / 0.16), rgb(230 221 202 / 0.14));
  --site-accent: light-dark(${colours.accentOnPaper}, ${colours.accent});
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 20px;
  box-sizing: border-box;
  padding: 14px 22px;
  border-bottom: 1px solid var(--site-rule);
  background: var(--site-ground);
  color: var(--site-print);
}
.site-header a {
  color: inherit;
  text-decoration: none;
}
.site-header a:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 3px;
}
.site-header-home {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
}
.site-header-home svg {
  display: block;
  flex: none;
}
.site-header nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 20px;
  font: 12.5px/1.5 "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
}
.site-header nav a {
  padding: 8px 0;
  color: var(--site-dim);
}
.site-header nav a:hover,
.site-header nav a[aria-current] {
  color: var(--site-print);
}
@media (max-width: 735px) {
  .site-header {
    padding: 14px 20px 8px;
  }
}
@media print {
  .site-header {
    display: none;
  }
}
`;

// The reference's theme colours a page's title for the dark banner behind it.
// Only the overview has that banner: every other page takes the colours of the
// page itself, or its title is pale on pale for readers in light mode.
const titleCss = `.documentation-hero--disabled {
  --color-documentation-intro-title: var(--color-header-text);
  --color-documentation-intro-eyebrow: var(--color-link);
}
`;

const links = nav.map((item) => {
  const href = "href" in item ? item.href : item.route;
  // Every page here is within Docs, so it is marked, though only one is it.
  const current = item.section === "docs" ? ' aria-current="true"' : "";
  return `<a href="${href}"${current}>${item.label}</a>`;
});

const header =
  `<header class="site-header">` +
  `<a class="site-header-home" href="/" aria-label="Stoic home">` +
  `<svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">${markShapes({ print: "currentColor", accent: "var(--site-accent)" })}</svg>` +
  `<svg viewBox="0 0 ${wordmark.width} ${wordmark.height}" width="${(wordmark.width * 0.3).toFixed(1)}" height="${(wordmark.height * 0.3).toFixed(1)}" fill="currentColor" aria-hidden="true"><path d="${wordmark.path}"/></svg>` +
  `</a><nav aria-label="Stoic site">${links.join("")}</nav></header>`;

/**
 * One of the reference's pages, with the site's header and icons, a title
 * that can be read, and the address search engines should know it by.
 */
export function withSiteHeader(html: string, canonical: string | undefined): string {
  const link =
    canonical && !html.includes('rel="canonical"') ? `<link rel="canonical" href="${new URL(canonical).href}">` : "";
  const page = html
    .replace("/docs/favicon.ico", "/favicon.ico")
    .replace("/docs/favicon.svg", "/icon.svg")
    .replace("</head>", () => `${link}<style>${css}${titleCss}</style></head>`)
    .replace(/<body[^>]*>/, (body) => `${body}${header}`);
  if (!page.includes(css) || !page.includes(header))
    throw new Error("The DocC reference's page has no <head> or <body> to put the site's header in.");
  return page;
}
