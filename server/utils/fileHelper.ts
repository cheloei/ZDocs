import fs from "fs";
import path from "path";

export const checkDirExists = (dirPath: string): boolean => {
  const resolvedPath = path.isAbsolute(dirPath)
    ? dirPath
    : path.resolve(process.cwd(), dirPath);
  try {
    return (
      fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()
    );
  } catch {
    return false;
  }
};

export const getAllPaths = (
  dirPath: string,
  type: "both" | "file" | "directory" = "both",
  extension?: string // e.g. ".md" or ".txt"
): string[] => {
  const resolvedPath = path.isAbsolute(dirPath)
    ? dirPath
    : path.resolve(process.cwd(), dirPath);

  if (!checkDirExists(resolvedPath)) {
    return [];
  }

  const results: string[] = [];

  const traverse = (currentPath: string) => {
    const items = fs.readdirSync(currentPath);

    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      let stat: fs.Stats;
      try {
        stat = fs.statSync(fullPath);
      } catch {
        continue;
      }

      const isFile = stat.isFile();
      const isDirectory = stat.isDirectory();

      let shouldAdd = false;

      if (type === "file" && isFile) {
        shouldAdd = true;
      } else if (type === "directory" && isDirectory) {
        shouldAdd = true;
      } else if (type === "both") {
        shouldAdd = true;
      }

      if (shouldAdd && isFile && extension) {
        const ext = path.extname(fullPath);
        if (ext !== extension) {
          shouldAdd = false;
        }
      }

      if (shouldAdd) {
        results.push(fullPath);
      }

      if (isDirectory) {
        traverse(fullPath);
      }
    }
  };

  traverse(resolvedPath);
  return results;
};
