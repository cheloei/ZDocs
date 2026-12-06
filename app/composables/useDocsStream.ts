import { ref } from "vue";
import { ZDocsConfig } from "~~/config";

export function useDocsStream() {
  const content = ref("");
  const isStreaming = ref(false);
  const error = ref<string | null>(null);
  const baseURL = useRuntimeConfig().app.baseURL.replace(/\/$/, "");
  let abortController: AbortController | null = null;

  function abort() {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
  }

  async function loadMarkdown(filePath: string): Promise<string | null> {
    abort();
    error.value = null;
    const url = `${baseURL}${ZDocsConfig.content.publicBasePath}/content/${filePath}`;

    // Full fetch during SSR to ensure complete HTML output
    if (import.meta.server) {
      try {
        const text = await $fetch<string>(url, { responseType: "text" });
        content.value = text;
        return text;
      } catch {
        error.value = "Failed to load content";
        content.value = "";
        return null;
      }
    }

    // Progressive streaming on client
    abortController = new AbortController();
    isStreaming.value = true;
    content.value = "";

    try {
      const response = await fetch(url, { signal: abortController.signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      if (!response.body) {
        const text = await response.text();
        content.value = text;
        return text;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        content.value = fullText;
      }

      fullText += decoder.decode();
      content.value = fullText;
      return fullText;
    } catch (err: any) {
      if (err?.name === "AbortError") return null;
      error.value = err?.message || "Failed to stream content";
      content.value = "";
      return null;
    } finally {
      isStreaming.value = false;
    }
  }

  return {
    content,
    isStreaming,
    error,
    loadMarkdown,
    abort,
  };
}