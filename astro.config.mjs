// @ts-check

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { rehypeValleyfieldStar } from "./src/lib/rehype-valleyfield-star";

export default defineConfig({
  integrations: [react()],
  markdown: {
    rehypePlugins: [rehypeValleyfieldStar],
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
