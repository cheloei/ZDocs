// server/middleware/apiErrorHandler.ts
import { ZDocsConfig } from "~~/config";

export default defineEventHandler(async (event) => {
  if (!event.path.startsWith("/api/")) return;

  try {} 
  catch (error: any) {
    const statusCode = error.statusCode || 500;
    event.node.res.statusCode = statusCode;
    event.node.res.setHeader("Content-Type", "application/json");
    event.node.res.end(
      JSON.stringify({
        success: false,
        httpStatusCode: statusCode,
        error: error.message || ZDocsConfig.locale.error.unknownError,
      }),
    );
  }
});
