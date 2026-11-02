import type { Metadata } from "next";
import {
  EB_Garamond,
  Geist_Mono,
  IM_Fell_English,
  League_Gothic,
} from "next/font/google";
import { search } from "@/content/search";
import { servedFrom } from "@/lib/seo";
import "./globals.css";

const leagueGothic = League_Gothic({
  variable: "--font-league-gothic",
  subsets: ["latin"],
});
const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const imFell = IM_Fell_English({
  variable: "--font-im-fell",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Images resolve against the host serving this build; the canonical
// address is each page's own (lib/seo), so a page that forgot one, and the
// 404, never claim to be the homepage.
export const metadata: Metadata = {
  metadataBase: servedFrom,
  title: { default: search.home.title, template: "%s · Stoic" },
  description: search.home.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${leagueGothic.variable} ${ebGaramond.variable} ${imFell.variable} ${geistMono.variable}`}
    >
      <body className="min-h-svh bg-ground text-print">{children}</body>
    </html>
  );
}
