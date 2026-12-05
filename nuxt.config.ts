import { ZDocsConfig } from "./config";

export default defineNuxtConfig({
  compatibilityDate: "2026-06-02",
  devtools: { enabled: false },
  ssr: true,
  modules: ["./modules/zdocs-sync"],
  css: [
    "bootstrap/dist/css/bootstrap.min.css",
    "~/assets/css/markdown-code-rtl.css",
  ],
  app: {
    head: {
      htmlAttrs: {
        dir: ZDocsConfig.basic.dir,
        lang: ZDocsConfig.basic.lang,
      },
      titleTemplate: "%s - ZDocs",
    },
  },
  vite: {
    optimizeDeps: {
      include: ["bootstrap"],
    },
  },
  sourcemap: false,
});