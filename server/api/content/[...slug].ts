/*
  API Endpoint: /api/content/[...slug]
  Purpose: Streams the content of a markdown file (.md) directly to the client.
           More efficient for large files as it avoids loading the entire file into memory.
  Flow:
    1. Validate slug, prevent directory traversal.
    2. Check file existence and that it's a regular file.
    3. Set appropriate response headers (Content-Type, Content-Length if available).
    4. Create a read stream from the file and pipe it to the HTTP response.
    5. Handle stream errors (e.g., file disappears during read).
*/

import path from "path";
import fs from "fs";
import { ZDocsConfig } from "~~/config/index";
import { checkDirExists } from "~~/server/utils/fileHelper";

export default defineEventHandler(async (event) => {
  const slug = event.context.params?.slug;

  // Validate slug
  if (!slug || !slug.endsWith(".md")) {
    event.node.res.statusCode = 400;
    return { error: "Invalid file path" };
  }

  // Normalize and prevent directory traversal
  const normalized = path.normalize(slug).replace(/^(\.\.(\/|$))+/, "");
  if (normalized.startsWith("..") || normalized.includes("../")) {
    event.node.res.statusCode = 400;
    return { error: "Invalid path" };
  }

  const filePath = normalized.replaceAll("\\", "/");
  const fullFilePath = `${ZDocsConfig.content.docsBaseDire}/${filePath}`;
  const dirPath = path.dirname(fullFilePath);

  // Check directory and file existence
  if (!checkDirExists(dirPath)) {
    event.node.res.statusCode = 404;
    return { error: "Directory not found" };
  }
  if (!fs.existsSync(fullFilePath) || !fs.statSync(fullFilePath).isFile()) {
    event.node.res.statusCode = 404;
    return { error: "File not found" };
  }

  // Optionally, we could check config, but for streaming we skip to avoid extra read.
  // (If needed, you can still call findProjectDirConfig and return 404 if not configured.)

  // Set response headers
  event.node.res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  // Set Content-Length if known (optional but helpful)
  const stat = fs.statSync(fullFilePath);
  event.node.res.setHeader("Content-Length", stat.size);
  event.node.res.setHeader("Cache-Control", "no-cache");

  // Create read stream and pipe to response
  const stream = fs.createReadStream(fullFilePath);
  stream.pipe(event.node.res);

  // Handle stream errors (e.g., file read error)
  stream.on("error", (err) => {
    console.error("Stream error:", err);
    if (!event.node.res.headersSent) {
      event.node.res.statusCode = 500;
      event.node.res.end(JSON.stringify({ error: "Failed to read file" }));
    } else {
      event.node.res.end();
    }
  });

  // Return a promise that resolves when the stream ends.
  // This is required for defineEventHandler to know when response is done.
  return new Promise((resolve, reject) => {
    stream.on("end", () => resolve(null));
    stream.on("error", reject);
  });
});