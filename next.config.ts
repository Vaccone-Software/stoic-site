import type { NextConfig } from "next";

// Pages are made ahead and kept, and made again as the library's releases
// change (lib/stoic). Cache Components is off: it is for pages that mix kept
// and live parts, and every page here is kept whole.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  redirects: async () => [
    { source: "/docs", destination: "/docs/documentation/stoic/", permanent: false },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
