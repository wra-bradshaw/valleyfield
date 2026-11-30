// @ts-check

import cloudflare from "@astrojs/cloudflare";
import { unified } from "@astrojs/markdown-remark";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { rehypeResponsiveImages } from "./src/lib/build/rehype-responsive-images";

export default defineConfig({
  adapter: cloudflare({
    imageService: "compile",
  }),
  session: false,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "viewport",
  },
  integrations: [react()],
  redirects: {
    // Temporary redirects (302) for migrating from https://www.valleyfieldnewnorfolk.com.au
    // Change status to 301 once the migration has been verified.
    "/search": { status: 302, destination: "/" },
    "/form-complete": { status: 302, destination: "/contact" },
    "/post": { status: 302, destination: "/blog" },
    "/post/[slug]": { status: 302, destination: "/blog/[slug]" },
  },
  build: {
    inlineStylesheets: "auto",
  },
  image: {
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: {
        avif: { quality: 48, effort: 6 },
        webp: { quality: 75, effort: 6 },
        jpeg: { quality: 78, mozjpeg: true, progressive: true },
      },
    },
  },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeResponsiveImages],
    }),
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
            display: "swap",
          },
        ],
      },
    },
  ],
});
