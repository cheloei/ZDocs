import type { ZDocsProjectsConfig } from "../types/config";

export const ZDocsProjects: ZDocsProjectsConfig[] = [
  {
    path: "/zdocs",
    sections: [
      {
        path: "/1-getting-started",
        title: "1-getting started",
      },
      {
        path: "/2-writing",
        title: "2-writing",
      },
      {
        path: "/3-customization",
        title: "3-customization",
      },
      {
        path: "/4-development",
        title: "4-development",
        subs: [{ path: "/tools", title: "extentions" }],
      },
    ],
  },
];
