import type { ZDocsLocalesConfig } from "../types/config";

export const ZDocsLocalesEn: ZDocsLocalesConfig = {
  common: {
    home: "Home",
    docs: "Docs",
    reload: "Reload",
    copy: "Copy",
    copied: "✅ Copied",
    copyError: "❌ Copy failed",
    backToHome: "Back to Home",
    loading: "Loading...",
    menuLoading: "Loading menu...",
    contentNotFound: "Content not found.",
  },
  home: {
    badge: "Documentation Hub",
    title: "ZDocs",
  },
  navigation: {
    next: "Next",
    previous: "Previous",
    tableOfContents: "Table of Contents",
    menu: "Menu",
  },
  editor: {
    newDoc: "New",
    open: "Open",
    save: "Save",
    copyMd: "Copy MD",
    chars: "chars",
    defaultContent: "# New Document\n\nWelcome 👋\n",
    fileNamePrompt: "Enter file name:",
    defaultFileName: "document",
    confirmClear: "Clear editor content?",
    copied: "Markdown copied.",
    copyFailed: "Copy failed.",
  },
  error: {
    pageNotFound: "The page you are looking for was not found.",
    internalServerError: "An internal server error occurred.",
    unknownError: "An error occurred.",
    detailsTitle: "🔍 Error details",
    copyDetails: "📋 Copy error text",
  },
};