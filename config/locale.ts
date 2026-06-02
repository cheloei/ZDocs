// config/locale.ts
import type { ZDocsLocalesConfig } from "~~/types/config";

export const ZDocsLocales: ZDocsLocalesConfig = {
  common: {
    home: "Home",
    reload: "Reload",
    copy: "Copy",
    copied: "✅ Copied",
    copyError: "❌ Copy failed",
    backToHome: "Back to Home",
    loading: "Loading...",
    menuLoading: "Loading menu...",
    contentNotFound: "Content not found.",
  },
  navigation: {
    next: "Next",
    previous: "Previous",
    tableOfContents: "Table of Contents",
    menu: "Menu",
  },
  error: {
    pageNotFound: "The page you are looking for was not found.",
    internalServerError: "An internal server error occurred.",
    unknownError: "An error occurred.",
    detailsTitle: "🔍 Error details",
    copyDetails: "📋 Copy error text",
  },
};