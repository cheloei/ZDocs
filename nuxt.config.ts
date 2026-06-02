// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: "2026-06-02",
  devtools: { enabled: false },
  css: ["bootstrap/dist/css/bootstrap.rtl.min.css"],
  modules: ["@pinia/nuxt"],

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
});