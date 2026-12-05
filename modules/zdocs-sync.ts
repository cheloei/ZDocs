import fs from "fs-extra";
import path from "path";
import { defineNuxtModule } from "@nuxt/kit";
import { findProjectDirConfig, ZDocsConfig } from "../config";
import type { ZDocsProjectSectionsConfig } from "../types/config";

function getAllMarkdownFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];

  const traverse = (currentPath: string) => {
    for (const item of fs.readdirSync(currentPath)) {
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (stat.isFile() && path.extname(fullPath) === ".md") {
        results.push(fullPath);
      }
    }
  };

  traverse(dirPath);
  return results;
}

function extractTitleFromMarkdown(filePath: string, fallback: string): string {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const title = trimmed.replace(/^#+\s*/, "").replace(/[`*_~]/g, "");
      if (title.length > 0) return title;
    }
  } catch {
    // Fallback to filename
  }
  return fallback;
}

function buildProjectMenu(
  projectSlug: string,
  docsRootDir: string
): { menu: ZDocsProjectSectionsConfig; routes: string[] } | null {
  const projectDir = path.join(docsRootDir, projectSlug);
  if (!fs.existsSync(projectDir)) return null;

  const mdFiles = getAllMarkdownFiles(projectDir);
  const treeMap = new Map<string, ZDocsProjectSectionsConfig>();
  const routes: string[] = [`/docs/${projectSlug}`];

  const getOrCreateDirNode = (dirPath: string): ZDocsProjectSectionsConfig => {
    if (treeMap.has(dirPath)) return treeMap.get(dirPath)!;
    const dirConfig = findProjectDirConfig(`/${dirPath}`) as ZDocsProjectSectionsConfig | null;
    const node: ZDocsProjectSectionsConfig = {
      path: dirPath,
      title: dirConfig?.title ?? path.basename(dirPath),
      subs: [],
    };
    treeMap.set(dirPath, node);
    return node;
  };

  for (const fullPath of mdFiles) {
    const relativePath = path.relative(docsRootDir, fullPath).replace(/\\/g, "/");
    const segments = relativePath.split("/");
    const fileName = segments.pop()!;
    const baseName = path.basename(fileName, ".md");

    if (!/^\d+$/.test(baseName)) {
      throw new Error(
        `[ZDocs] Invalid filename "${fileName}" in "${relativePath}". Markdown files must be numeric (e.g., 1.md).`
      );
    }

    routes.push(`/docs/${relativePath}`);

    const fileNode: ZDocsProjectSectionsConfig & { _sortOrder?: number } = {
      path: relativePath,
      title: extractTitleFromMarkdown(fullPath, baseName),
      _sortOrder: parseInt(baseName, 10),
    };

    let currentDir = "";
    let parent: ZDocsProjectSectionsConfig | null = null;

    for (const segment of segments) {
      const dirPath = currentDir ? `${currentDir}/${segment}` : segment;
      const dirNode = getOrCreateDirNode(dirPath);
      if (parent && !parent.subs?.some((c) => c.path === dirNode.path)) {
        parent.subs = parent.subs ?? [];
        parent.subs.push(dirNode);
      }
      parent = dirNode;
      currentDir = dirPath;
    }

    if (parent) {
      parent.subs = parent.subs ?? [];
      if (!parent.subs.some((c) => c.path === fileNode.path)) {
        parent.subs.push(fileNode);
      }
    }
  }

  const sortNode = (node: ZDocsProjectSectionsConfig) => {
    if (!node.subs || node.subs.length === 0) return;
    node.subs.sort((a, b) => {
      const aIsFile = !a.subs || a.subs.length === 0;
      const bIsFile = !b.subs || b.subs.length === 0;
      if (aIsFile && bIsFile) {
        return ((a as any)._sortOrder ?? 0) - ((b as any)._sortOrder ?? 0);
      }
      if (aIsFile && !bIsFile) return 1;
      if (!aIsFile && bIsFile) return -1;
      return a.path.localeCompare(b.path);
    });
    for (const child of node.subs) sortNode(child);
  };

  const cleanSortOrder = (node: any) => {
    delete node._sortOrder;
    node.subs?.forEach(cleanSortOrder);
  };

  const rootNode = treeMap.get(projectSlug) ?? getOrCreateDirNode(projectSlug);
  sortNode(rootNode);
  cleanSortOrder(rootNode);

  return { menu: rootNode, routes };
}

export default defineNuxtModule({
  meta: {
    name: "zdocs-sync",
  },
  async setup(_options, nuxt) {
    const rootDir = nuxt.options.rootDir;
    const docsSrcDir = path.resolve(rootDir, ZDocsConfig.content.docsBaseDir);
    const publicBase = ZDocsConfig.content.publicBasePath.replace(/^\/+/, "");
    const publicTargetDir = path.resolve(rootDir, "public", publicBase);
    const contentTargetDir = path.join(publicTargetDir, "content");
    const menusTargetDir = path.join(publicTargetDir, "menus");

    const syncDocs = async () => {
      await fs.ensureDir(contentTargetDir);
      await fs.ensureDir(menusTargetDir);

      if (await fs.pathExists(docsSrcDir)) {
        await fs.copy(docsSrcDir, contentTargetDir, { overwrite: true });
      }

      const prerenderRoutes: string[] = ["/"];

      for (const project of ZDocsConfig.content.projects) {
        const slug = project.path.replace(/^\/+/, "");
        const isPrivate = project.private ?? ZDocsConfig.basic.private;
        const isSsr = !isPrivate;

        // Public projects use SSR; private projects use CSR
        nuxt.options.routeRules = nuxt.options.routeRules || {};
        nuxt.options.routeRules[`/docs/${slug}`] = { ssr: isSsr };
        nuxt.options.routeRules[`/docs/${slug}/**`] = { ssr: isSsr };

        const built = buildProjectMenu(slug, docsSrcDir);
        if (built) {
          await fs.writeJson(path.join(menusTargetDir, `${slug}.json`), built.menu);
          if (isSsr) {
            prerenderRoutes.push(...built.routes);
          }
        }
      }

      nuxt.options.nitro = nuxt.options.nitro || {};
      nuxt.options.nitro.prerender = nuxt.options.nitro.prerender || {};
      nuxt.options.nitro.prerender.routes = [
        ...(nuxt.options.nitro.prerender.routes || []),
        ...prerenderRoutes,
      ];
    };

    await syncDocs();

    nuxt.hook("build:before", async () => {
      await syncDocs();
    });
  },
});