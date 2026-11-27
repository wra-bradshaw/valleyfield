// @ts-check

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { rehypeResponsiveImages } from "./src/lib/rehype-responsive-images";
import { rehypeValleyfieldStar } from "./src/lib/rehype-valleyfield-star";

export default defineConfig({
  integrations: [react()],
  build: {
    inlineStylesheets: "always",
  },
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: {
        avif: { quality: 55, effort: 5 },
        webp: { quality: 75, effort: 6 },
        jpeg: { quality: 78, mozjpeg: true, progressive: true },
      },
    },
  },
  markdown: {
    rehypePlugins: [rehypeValleyfieldStar, rehypeResponsiveImages],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Source Serif 4",
      cssVariable: "--font-source-serif",
      weights: ["200 900"],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["serif"],
    },
    {
      provider: fontProviders.local(),
      name: "Valleyfield Star",
      cssVariable: "--font-valleyfield-star",
      fallbacks: [],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/valleyfield-star.woff2"],
            weight: "200 900",
            style: "normal",
            unicodeRange: ["U+E000-E0FF", "U+2734"],
            display: "block",
          },
        ],
      },
    },
  ],
});
