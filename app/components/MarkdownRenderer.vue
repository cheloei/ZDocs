<!--
  Component: MarkdownRenderer
  Purpose: Renders markdown content with syntax highlighting, HTML sanitization,
           and generates a nested table of contents (TOC) from headings.
  Flow:
    1. Receives markdown string via `content` prop.
    2. Uses markdown-it with plugins (anchor, footnote, task lists, etc.) to convert to HTML.
    3. Sanitizes HTML with DOMPurify (keeps safe attributes including 'id' for headings).
    4. Extracts headings from rendered DOM, assigns unique IDs, builds nested TOC structure.
    5. Emits 'toc-updated' event with the TOC tree.
  Dependencies: markdown-it, highlight.js, DOMPurify, various markdown-it plugins.
-->
<template>
  <div class="markdown-wrapper">
    <div ref="markdownContainer" class="markdown-body" v-html="sanitizedHtml" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import MarkdownIt from "markdown-it";
import hljs from "highlight.js";
import DOMPurify from "isomorphic-dompurify";
import anchor from "markdown-it-anchor";
import footnote from "markdown-it-footnote";
import taskLists from "markdown-it-task-lists";
import mark from "markdown-it-mark";
import sub from "markdown-it-sub";
import sup from "markdown-it-sup";
import attrs from "markdown-it-attrs";

import "highlight.js/styles/stackoverflow-light.css";

interface TocItem {
  level: number;
  text: string;
  id: string;
  children: TocItem[];
}

const props = withDefaults(
  defineProps<{
    content: string;
    sanitize?: boolean;
    tocDepth?: number;
  }>(),
  {
    sanitize: true,
    tocDepth: 6,
  }
);

const emit = defineEmits<{
  (e: "toc-updated", toc: TocItem[]): void;
}>();

const markdownContainer = ref<HTMLElement | null>(null);

// Initialize markdown-it with syntax highlighting and plugins
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true,
  highlight(code: string, lang?: string): string {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code>${hljs.highlight(code, { language: lang }).value}</code></pre>`;
      } catch {
        // fallback to plain escape if highlighting fails
      }
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(code)}</code></pre>`;
  },
});

// Register plugins
md.use(anchor, { permalink: false });
md.use(footnote);
md.use(taskLists, { enabled: true });
md.use(mark);
md.use(sub);
md.use(sup);
md.use(attrs);

// Generates a unique ID from heading text, avoiding duplicates
function generateId(text: string, existingIds: Set<string>): string {
  let base = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/^-|-$/g, "");
  if (!base) base = "heading";
  let id = base;
  let counter = 1;
  while (existingIds.has(id)) {
    id = `${base}-${counter++}`;
  }
  existingIds.add(id);
  return id;
}

// Builds a nested TOC tree from the rendered headings
function buildNestedTOC(): TocItem[] {
  if (!markdownContainer.value) return [];
  const headings = markdownContainer.value.querySelectorAll<HTMLHeadingElement>(
    "h1, h2, h3, h4, h5, h6"
  );
  const toc: TocItem[] = [];
  const stack: Array<{ level: number; children: TocItem[] }> = [{ level: 0, children: toc }];
  const existingIds = new Set<string>();

  headings.forEach((heading) => {
    const level = parseInt(heading.tagName.substring(1), 10);
    if (level > props.tocDepth) return;
    const text = heading.textContent?.trim() ?? "";
    let id = heading.id;
    if (!id) {
      id = generateId(text, existingIds);
      heading.id = id;
    } else {
      existingIds.add(id);
    }
    const item: TocItem = { level, text, id, children: [] };
    // Pop stack until we find a parent with lower level
    while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
    stack[stack.length - 1].children.push(item);
    stack.push(item);
  });
  return toc;
}

// Render markdown to HTML
const renderedHtml = computed(() => md.render(props.content || ""));

// Sanitize HTML (keep necessary attributes, especially 'id' for headings)
const sanitizedHtml = computed(() => {
  if (!props.sanitize) return renderedHtml.value;
  return DOMPurify.sanitize(renderedHtml.value, {
    ADD_ATTR: ["target", "rel", "checked", "disabled", "id"],
  });
});

// Emit TOC after DOM updates
async function updateTOC() {
  await nextTick();
  emit("toc-updated", buildNestedTOC());
}

// Watch for content changes and re‑generate TOC
watch(() => props.content, () => updateTOC(), { immediate: true });
watch(sanitizedHtml, () => updateTOC());
</script>

<style scoped>
.markdown-wrapper {
  width: 100%;
}
.markdown-body {
  direction: rtl;
  text-align: right;
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  font-size: 1rem;
  line-height: 1.8;
  overflow-wrap: break-word;
  color: #1f2937;
  background: #ffffff;
  color-scheme: light;
}
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  direction: rtl;
  text-align: right;
  border-bottom: none;
  font-weight: 700;
  margin-top: 2rem;
  margin-bottom: 1rem;
  scroll-margin-top: 80px;
}
.markdown-body :deep(h1) { font-size: 2.2rem; }
.markdown-body :deep(h2) { font-size: 1.8rem; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.3rem; }
.markdown-body :deep(h3) { font-size: 1.5rem; }
.markdown-body :deep(h4) { font-size: 1.25rem; }
.markdown-body :deep(p) { text-align: justify; margin: 1rem 0; }
.markdown-body :deep(a) { color: #2563eb; text-decoration: none; }
.markdown-body :deep(a:hover) { text-decoration: underline; }
.markdown-body :deep(blockquote) {
  border-inline-start: 4px solid #3b82f6;
  background: #f0f9ff;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  margin: 1.5rem 0;
  color: #1e3a8a;
}
.markdown-body :deep(ul), .markdown-body :deep(ol) { padding-inline-start: 1.75rem; margin: 0.75rem 0; }
.markdown-body :deep(li) { margin: 0.3rem 0; }
.markdown-body :deep(.task-list-item) { list-style: none; }
.markdown-body :deep(input[type="checkbox"]) { margin-inline-end: 0.5rem; vertical-align: middle; }
.markdown-body :deep(pre) {
  background: #f6f8fa;
  border-radius: 14px;
  padding: 1rem;
  overflow-x: auto;
  border: 1px solid #e9ecef;
}
.markdown-body :deep(code:not(pre code)) {
  padding: 0.2rem 0.4rem;
  border-radius: 6px;
  background: #f1f5f9;
  color: #d0312d;
  font-size: 0.9em;
}
.markdown-body :deep(pre code) {
  background: transparent;
  padding: 0;
  color: #1f2937;
}
.markdown-body :deep(table) {
  width: 100%;
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
  margin: 1.5rem 0;
  font-size: 0.9rem;
}
.markdown-body :deep(th), .markdown-body :deep(td) {
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  text-align: start;
}
.markdown-body :deep(th) { background: #f3f4f6; font-weight: 600; }
.markdown-body :deep(tr:nth-child(even)) { background: #fafafa; }
.markdown-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  margin: 1.5rem auto;
  display: block;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.markdown-body :deep(hr) { margin: 2rem 0; border: none; border-top: 2px solid #e5e7eb; }
.markdown-body :deep(.footnotes) {
  margin-top: 2rem;
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
  font-size: 0.85rem;
}
.markdown-body :deep(.footnote-ref) { font-size: 0.75rem; vertical-align: super; }
@media (max-width: 768px) {
  .markdown-body { padding: 1rem; }
  .markdown-body :deep(h1) { font-size: 1.8rem; }
  .markdown-body :deep(h2) { font-size: 1.5rem; }
  .markdown-body :deep(h3) { font-size: 1.3rem; }
  .markdown-body :deep(table) { font-size: 0.8rem; }
}
</style>