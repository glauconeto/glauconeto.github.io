import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";

import { SITE } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  integrations: [sitemap()],

  // Endereços do blog antigo (Jekyll) que mudaram de lugar.
  redirects: {
    "/archives": "/posts/",
    "/categories": "/tags/",
  },

  markdown: {
    shikiConfig: {
      themes: {
        light: "vitesse-light",
        dark: "vitesse-dark",
      },
      defaultColor: false,
      wrap: false,
    },
  },
});
