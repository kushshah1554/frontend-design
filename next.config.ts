import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: [],
    // checked after public/, so only for files that do not exist
    fallback: [{ source: "/media/:file(.*\\.(?:mp4|glb|mp3))", destination: "/missing-media" }],
  }),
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
