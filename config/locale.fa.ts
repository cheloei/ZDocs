// config/locale.ts
import type { ZDocsLocalesConfig } from "~~/types/config";

export const ZDocsLocales: ZDocsLocalesConfig = {
  common: {
    home: "صفحه اصلی",
    reload: "بارگذاری مجدد",
    copy: "کپی",
    copied: "✅ کپی شد",
    copyError: "❌ کپی نشد",
    backToHome: "بازگشت به صفحه اصلی",
    loading: "در حال بارگذاری...",
    menuLoading: "بارگذاری منو...",
    contentNotFound: "محتوایی یافت نشد.",
  },
  navigation: {
    next: "بعدی",
    previous: "قبلی",
    tableOfContents: "فهرست محتوا",
    menu: "فهرست",
  },
  error: {
    pageNotFound: "صفحه‌ای که به دنبال آن هستید پیدا نشد.",
    internalServerError: "خطای داخلی سرور رخ داده است.",
    unknownError: "خطایی رخ داده است.",
    detailsTitle: "🔍 جزئیات خطا",
    copyDetails: "📋 کپی متن خطا",
  },
};