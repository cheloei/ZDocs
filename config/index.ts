import type { ZDocsConfigType, ZDocsProjectsConfig, ZDocsProjectSectionsConfig } from "../types/config";
import { ZDocsLocales } from "./locale";
import { ZDocsProjects } from "./projects";

export const ZDocsConfig: ZDocsConfigType = {
  basic: { dir: "ltr", lang: "en" },
  locale: ZDocsLocales,
  content: {
    docsBaseDire: "server/docs",
    projects: ZDocsProjects,
  },
};

type ZDocsConfigItem = ZDocsProjectsConfig | ZDocsProjectSectionsConfig | ZDocsProjectSectionsConfig;

function findInItems(
  items: ZDocsConfigItem[],
  segments: string[],
  index: number
): ZDocsConfigItem | null {
  if (index >= segments.length) return null;

  const targetPath = "/" + segments[index];

  for (const item of items) {
    if (item.path === targetPath) {
      if (index === segments.length - 1) return item;

      const children: ZDocsConfigItem[] = [];
      if ("sections" in item && item.sections) {
        children.push(...item.sections);
      }
      if ("subs" in item && item.subs) {
        children.push(...item.subs);
      }

      if (children.length === 0) return null;
      const found = findInItems(children, segments, index + 1);
      if (found) return found;
    }
  }
  return null;
}

export const findProjectDirConfig = (path: string): ZDocsConfigItem | null => {
  const segments = path.split("/").filter((seg) => seg !== "");
  if (segments.length === 0) return null;
  return findInItems(ZDocsProjects, segments, 0);
};