import type { NextConfig } from "next";

// A fully static site: `next build` writes plain HTML, CSS, JS and images to
// `out/`, which Vercel serves as is.
// Cache Components is off: its partial prerendering needs a server, and an
// export has none.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
