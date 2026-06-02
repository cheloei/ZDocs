<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, useAttrs } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
  }>(),
  {
    modelValue: "",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const attrs = useAttrs();

const editorEl = ref<HTMLElement | null>(null);
const editor = ref<any>(null);

const toolbarItems = [
  ["heading"],
  ["bold", "italic", "strike"],
  ["hr", "quote"],
  ["ul", "ol", "task"],
  ["table", "link", "image"],
  ["code", "codeblock"],
];

function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result as string);
    };

    reader.onerror = reject;

    reader.readAsDataURL(file);
  });
}

onMounted(() => {
  const { $createToastEditor } = useNuxtApp();

  editor.value = $createToastEditor({
    el: editorEl.value!,

    initialEditType: "wysiwyg",

    previewStyle: "tab",

    hideModeSwitch: false,

    initialValue: props.modelValue,

    toolbarItems,

    hooks: {
      async addImageBlobHook(
        blob: File,
        callback: (url: string, text?: string) => void,
      ) {
        const base64 = await imageToBase64(blob);

        callback(base64, blob.name);

        return false;
      },
    },
  });

  editor.value.on("change", () => {
    emit("update:modelValue", editor.value.getMarkdown());
  });
});

onBeforeUnmount(() => {
  editor.value?.destroy?.();
});

defineExpose({
  getMarkdown: () => {
    return editor.value?.getMarkdown?.() ?? "";
  },

  setMarkdown: (value: string) => {
    editor.value?.setMarkdown?.(value, false);
  },

  focus: () => {
    editor.value?.focus?.();
  },

  insertText: (text: string) => {
    editor.value?.insertText?.(text);
  },
});

watch(
  () => props.modelValue,
  (value) => {
    if (!editor.value) return;

    const current = editor.value.getMarkdown();

    if (current === value) return;

    editor.value.setMarkdown(value ?? "");
  },
);
</script>

<template>
  <div ref="editorEl" v-bind="attrs" />
</template>

<style scoped>
:deep(.toastui-editor-defaultUI) {
  border-radius: 10px;
}

:deep(.toastui-editor-mode-switch) {
  border-top: 1px solid var(--bs-border-color, #dee2e6);
}
</style>
