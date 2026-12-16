import path from "node:path";
import type { NextConfig } from "next";

// Racine du projet (dossier parent de front/), pour que Next puisse lire ../shared
const racineProjet = path.resolve(process.cwd(), "..");

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: racineProjet,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: racineProjet,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
