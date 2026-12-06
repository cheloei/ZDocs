import type {
  ResolvedProjectConfig,
  ZDocsConfigType,
  ZDocsProjectsConfig,
  ZDocsProjectSectionsConfig,
} from "../types/config";
import { ZDocsLocalesEn } from "./locale";
import { ZDocsLocalesFa } from "./locale.fa";
import { ZDocsProjects } from "./projects";

export const ZDocsConfig: ZDocsConfigType = {
  basic: {
    dir: "ltr",
    lang: "en",
    private: false,
  },
  locale: ZDocsLocalesEn,
  content: {
    docsBaseDir: "server/docs",
    publicBasePath: "/_zdocs",
    projects: ZDocsProjects,
  },
};

type ZDocsConfigItem = ZDocsProjectsConfig | ZDocsProjectSectionsConfig;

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
      if ("sections" in item && item.sections) children.push(...item.sections);
      if ("subs" in item && item.subs) children.push(...item.subs);

      if (children.length === 0) return null;
      const found = findInItems(children, segments, index + 1);
      if (found) return found;
    }
  }
  return null;
}

export const findProjectDirConfig = (path: string): ZDocsConfigItem | null => {
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  return findInItems(ZDocsProjects, segments, 0);
};

export const resolveProjectConfig = (projectSlug?: string): ResolvedProjectConfig => {
  const normalized = projectSlug ? `/${projectSlug.replace(/^\/+/, "")}` : "";
  const project = ZDocsProjects.find((p) => p.path === normalized) ?? null;
  const isPrivate = project?.private ?? ZDocsConfig.basic.private;

  return {
    dir: project?.dir ?? ZDocsConfig.basic.dir,
    lang: project?.lang ?? ZDocsConfig.basic.lang,
    locale: project?.locale ?? ZDocsConfig.locale,
    private: isPrivate,
    ssr: !isPrivate,
    project,
  };
};

export const getPublicProjects = (): ZDocsProjectsConfig[] => {
  return ZDocsProjects.filter((p) => !(p.private ?? ZDocsConfig.basic.private));
};