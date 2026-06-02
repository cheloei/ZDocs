<script setup lang="ts">
const defaultMd = `# New Document
Welcome 👋
`;
const content = ref(defaultMd);

const editorKey = ref(0);

function downloadMarkdown() {
  const fileName = prompt("enter file name:", "document");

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

    alert("Markdown copied.");
  } catch {
    alert("Copy failed.");
  }
}

function newDocument() {
  if (!confirm("clear editor content ?")) {
    return;
  }

  content.value = defaultMd;
  editorKey.value++;
}
</script>

<template>
  <div class="editor-layout">
    <header class="editor-toolbar">
      <button class="btn btn-success" @click="newDocument">📄 New</button>

      <label class="btn btn-outline-secondary">
        📂 Open

        <input
          hidden
          type="file"
          accept=".md,.markdown,.txt"
          @change="openMarkdown"
        />
      </label>

      <button class="btn btn-primary" @click="downloadMarkdown">💾 Save</button>

      <button class="btn btn-outline-secondary" @click="copyMarkdown">
        📋 Copy MD
      </button>

      <div class="ms-auto small text-muted">
        {{ content.length.toLocaleString() }} chars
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

.editor-content {
  flex: 1;
  min-height: 0;
}

.editor-content :deep(.toastui-editor-defaultUI) {
  height: 100%;
}
</style>
