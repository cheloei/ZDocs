import type { ZDocsProjectsConfig } from "../types/config";
import { ZDocsLocalesEn } from "./locale";
import { ZDocsLocalesFa } from "./locale.fa";

export const ZDocsProjects: ZDocsProjectsConfig[] = [
  {
    path: "/zdocs",
    title: "ZDocs",
    description: "Open-source documentation platform",
    dir: "ltr",
    lang: "en",
    locale: ZDocsLocalesEn,
    private: false,
    sections: [
      { path: "/1-getting-started", title: "1-getting started" },
      { path: "/2-writing", title: "2-writing" },
      { path: "/3-customization", title: "3-customization" },
      {
        path: "/4-development",
        title: "4-development",
        subs: [{ path: "/tools", title: "extensions" }],
      },
    ],
  },
  {
    path: "/zdocs-fa",
    title: "ZDocs Persian",
    description: "پلتفرم مدیریت داکیومنت متن باز",
    dir: "rtl",
    lang: "fa",
    locale: ZDocsLocalesFa,
    private: false,
    sections: [
      { path: "/1-getting-started", title: "۱. شروع کار" },
      { path: "/2-writing", title: "۲. نوشتن مستندات" },
      { path: "/3-customization", title: "۳. سفارشی‌سازی" },
      {
        path: "/4-development",
        title: "۴. توسعه",
        subs: [{ path: "/tools", title: "افزونه‌ها و ابزارها" }],
      },
    ],
  }
];