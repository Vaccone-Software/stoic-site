import { site } from "@/content/site";
import { docs } from "@/lib/paths";

export type NavSection = "docs" | "adopting" | "design" | "changelog";

/**
 * The primary navigation, on this site's pages (components/SiteHeader.tsx)
 * and on the DocC reference (lib/docs-header.ts). A `route` is a page of this
 * app, without the base path; an `href` is not, and is complete.
 */
export const nav: readonly (
  | { label: string; href: string; section?: NavSection }
  | { label: string; route: string; section: NavSection }
)[] = [
  { label: "Docs", href: docs(), section: "docs" },
  { label: "Adopting", route: "/adopting/", section: "adopting" },
  { label: "Design", route: "/design/", section: "design" },
  { label: "Changelog", route: "/changelog/", section: "changelog" },
  { label: "GitHub", href: site.repository },
];
