import fs from "fs-extra";
import path from "path";

import {ZDocsConfig} from "./config"

// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: "2026-06-02",
  devtools: { enabled: false },
  css: ["bootstrap/dist/css/bootstrap.rtl.min.css"],
  app: {
    head: {
      htmlAttrs: {
        dir: "ltr",
        lang: "en",
      },
      titleTemplate: "%s - ZDocs",
      // link: [{ rel: "shortcut icon", href: "/assets/images/logo/main.png" }]
    },
  },
  vite: {
    optimizeDeps: {
      include: ["bootstrap"],
    },
    css: {
      preprocessorOptions: {
        scss: {},
      },
    },
  },
  nitro: {
    hooks: {
      async compiled() {
        const src = path.resolve(`./${ZDocsConfig.content.docsBaseDire}`);
        const dest = path.resolve(`./.output/${ZDocsConfig.content.docsBaseDire}`);

        await fs.copy(src, dest);

        console.log("✓ docs copied");
      },
    },
  },
  sourcemap: false
});
