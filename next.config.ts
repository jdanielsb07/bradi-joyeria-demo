import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Exporta un sitio estático en out/ para correrlo en la laptop sin internet.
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
