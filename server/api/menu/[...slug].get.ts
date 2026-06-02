/*
  API Endpoint: /api/menu/[...slug]
  Purpose: Builds a sorted menu tree from markdown files.
  Rules:
    - All .md files must be named with numeric order: 1.md, 2.md, ...
    - Sorting is done by the numeric prefix (1, 2, 3...)
    - Non-numeric filenames cause an error response.
    - Top-level sections (directories) are sorted in ASCENDING order by path.
    - Nested directories are sorted ascending by path.
    - Title of each file is extracted from the first meaningful line of the .md file.
    - Temporary property _sortOrder is removed from final response.
*/

import { errorResponse, successResponse } from "~~/server/utils/responseHelper";
import path from "path";
import fs from "fs";
import { findProjectDirConfig, ZDocsConfig } from "~~/config/index";
import { checkDirExists, getAllPaths } from "~~/server/utils/fileHelper";
import { ZDocsProjectSectionsConfig } from "~~/types/config";
import { handleApi } from "~~/server/utils/apiHandler";

// Helper: extract title from first non-empty line of markdown file
function extractTitleFromMarkdown(filePath: string, defaultTitle: string): string {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === "") continue;
      // Remove markdown heading markers (#, ##, etc.) and any extra spaces
      let title = trimmed.replace(/^#+\s*/, "");
      // If it's not a heading, still use the line as is (strip basic markdown)
      title = title.replace(/[`*_~]/g, "");
      if (title.length > 0) return title;
    }
    return defaultTitle;
  } catch (err) {
    console.error(`Failed to read ${filePath} for title extraction:`, err);
    return defaultTitle;
  }
}

export default defineEventHandler(async (event) => {
  return handleApi(event, async () => {
    const slug = event.context.params?.slug;
    if (!slug || slug.length === 0) {
      return errorResponse("invalid path", 400);
    }

    // Sanitize path
    const normalized = path.normalize(slug).replace(/^(\.\.(\/|$))+/, "");
    if (normalized.startsWith("..") || normalized.includes("../")) {
      return errorResponse("invalid path", 400);
    }

    const docPath = normalized.replace(/\.md$/i, "").replaceAll("\\", "/");
    const docFullPath = `${ZDocsConfig.content.docsBaseDire}/${docPath}`;

    const currentConfig = findProjectDirConfig(`/${docPath}`);
    if (!currentConfig || !checkDirExists(docFullPath)) {
      return errorResponse("not found", 404);
    }

    // Collect all markdown files
    const markdownFiles = getAllPaths(docFullPath, "file", ".md");
    const projectRoot = process.cwd();
    const docsBaseDir = ZDocsConfig.content.docsBaseDire;

    const getRelativePath = (absolutePath: string): string => {
      let rel = path.relative(projectRoot, absolutePath).replace(/\\/g, "/");
      if (rel.startsWith(`${docsBaseDir}/`)) {
        rel = rel.slice(docsBaseDir.length + 1);
      }
      return rel;
    };

    // Helper: extract numeric order from filename (e.g., "42.md" -> 42)
    function getNumericOrder(filename: string): number | null {
      const base = path.basename(filename, ".md");
      if (/^\d+$/.test(base)) {
        return parseInt(base, 10);
      }
      return null;
    }

    // Validate all files have numeric names
    const invalidFiles: string[] = [];
    for (const fullPath of markdownFiles) {
      const baseName = path.basename(fullPath);
      if (getNumericOrder(baseName) === null) {
        invalidFiles.push(baseName);
      }
    }
    if (invalidFiles.length > 0) {
      return errorResponse(
        `Invalid filenames: ${invalidFiles.join(", ")}. All markdown files must be numeric (e.g., 1.md, 2.md).`,
        400
      );
    }

    // Map to store directory nodes
    const treeMap = new Map<string, ZDocsProjectSectionsConfig>();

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

    // Process each file and build the tree
    for (const fullPath of markdownFiles) {
      const relativePath = getRelativePath(fullPath);
      const segments = relativePath.split("/");
      const fileName = segments.pop()!;
      const numericPart = path.basename(fileName, ".md");
      // Extract title from file content
      const fileTitle = extractTitleFromMarkdown(fullPath, numericPart);

      const fileNode: ZDocsProjectSectionsConfig & { _sortOrder?: number } = {
        path: relativePath,
        title: fileTitle,
        _sortOrder: parseInt(numericPart, 10),
      };

      let currentDir = "";
      let parent: ZDocsProjectSectionsConfig | null = null;

      for (const segment of segments) {
        const dirPath = currentDir ? `${currentDir}/${segment}` : segment;
        const dirNode = getOrCreateDirNode(dirPath);
        if (parent && !parent.subs?.some(child => child.path === dirNode.path)) {
          if (!parent.subs) parent.subs = [];
          parent.subs.push(dirNode);
        }
        parent = dirNode;
        currentDir = dirPath;
      }

      if (parent) {
        if (!parent.subs) parent.subs = [];
        if (!parent.subs.some(child => child.path === fileNode.path)) {
          parent.subs.push(fileNode);
        }
      }
    }

    // Recursive sort function:
    // - Files (leaf nodes) by numeric _sortOrder (ascending)
    // - Top-level directories: ASCENDING order by path
    // - Nested directories: ASCENDING order by path
    function sortNode(node: ZDocsProjectSectionsConfig, isTopLevel: boolean = false) {
      if (!node.subs || node.subs.length === 0) return;
      node.subs.sort((a, b) => {
        const aIsFile = !a.subs || a.subs.length === 0;
        const bIsFile = !b.subs || b.subs.length === 0;
        if (aIsFile && bIsFile) {
          const aOrder = (a as any)._sortOrder ?? 0;
          const bOrder = (b as any)._sortOrder ?? 0;
          return aOrder - bOrder;
        }
        if (aIsFile && !bIsFile) return 1;   // directories before files (optional)
        if (!aIsFile && bIsFile) return -1;
        // both directories
        // Ascending order for all directories (top-level and nested)
        return a.path.localeCompare(b.path);
      });
      for (const child of node.subs) {
        sortNode(child, false);
      }
      // Remove temporary _sortOrder property from all nodes
      delete (node as any)._sortOrder;
      if (node.subs) {
        for (const child of node.subs) {
          delete (child as any)._sortOrder;
        }
      }
    }

    // Retrieve the root node
    let rootNode = treeMap.get(docPath);
    if (!rootNode) {
      const rootConfig = findProjectDirConfig(`/${docPath}`) as ZDocsProjectSectionsConfig | null;
      rootNode = {
        path: docPath,
        title: rootConfig?.title ?? path.basename(docPath),
        subs: [],
      };
    }
    // Sort root node (top-level = true)
    sortNode(rootNode, true);

    // Final cleanup: ensure no _sortOrder remains in deep nested objects
    function cleanSortOrder(node: any) {
      delete node._sortOrder;
      if (node.subs) {
        node.subs.forEach(cleanSortOrder);
      }
    }
    cleanSortOrder(rootNode);

    return successResponse([rootNode]);
  });
});