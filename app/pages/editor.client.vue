<script setup lang="ts">
import { ZDocsConfig } from "~~/config";

const editorLocale = ZDocsConfig.locale.editor;
const content = ref(editorLocale.defaultContent);
const editorKey = ref(0);

function downloadMarkdown() {
  const fileName = prompt(
    editorLocale.fileNamePrompt,
    editorLocale.defaultFileName
  );
  if (!fileName) return;
  const blob = new Blob([content.value], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".md") ? fileName : `${fileName}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function openMarkdown(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const text = await file.text();
  content.value = text;
  editorKey.value++;
  input.value = "";
}

async function copyMarkdown() {
  try {
    await navigator.clipboard.writeText(content.value);
    alert(editorLocale.copied);
  } catch {
    alert(editorLocale.copyFailed);
  }
}

function newDocument() {
  if (!confirm(editorLocale.confirmClear)) return;
  content.value = editorLocale.defaultContent;
  editorKey.value++;
}
</script>

<template>
  <div class="editor-layout">
    <header class="editor-toolbar">
      <button class="btn btn-success" @click="newDocument">
        📄 {{ editorLocale.newDoc }}
      </button>
      <label class="btn btn-outline-secondary">
        📂 {{ editorLocale.open }}
        <input
          hidden
          type="file"
          accept=".md,.markdown,.txt"
          @change="openMarkdown"
        />
      </label>
      <button class="btn btn-primary" @click="downloadMarkdown">
        💾 {{ editorLocale.save }}
      </button>
      <button class="btn btn-outline-secondary" @click="copyMarkdown">
        📋 {{ editorLocale.copyMd }}
      </button>
      <div class="char-counter small text-muted">
        {{ content.length.toLocaleString() }} {{ editorLocale.chars }}
      </div>
    </header>
    <main class="editor-content">
      <MarkdownEditor
        :key="editorKey"
        ref="editorRef"
        v-model="content"
        style="min-height: 700px"
      />
    </main>
  </div>
</template>

<style scoped>
.editor-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.editor-toolbar {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #dee2e6;
  flex-shrink: 0;
}

.char-counter {
  margin-inline-start: auto;
}

.editor-content {
  flex: 1;
  min-height: 0;
}

.editor-content :deep(.toastui-editor-defaultUI) {
  height: 100%;
}
</style>