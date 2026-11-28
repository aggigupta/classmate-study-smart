import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // We use the classic (simpler) Next.js mode: pages that need the logged-in
  // user are simply built fresh on every visit. So "cacheComponents" stays off.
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
