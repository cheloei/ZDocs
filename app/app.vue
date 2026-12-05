<template>
  <NuxtLayout>
    <NuxtPage :key="route.fullPath" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { resolveProjectConfig } from "~~/config";

const route = useRoute();

const activeProjectSlug = computed(() => {
  if (!route.path.startsWith("/docs/")) return undefined;
  const slug = route.params.slug;
  const raw = Array.isArray(slug) ? slug[0] : slug?.split("/")[0];
  return raw || undefined;
});

const projectConfig = computed(() => resolveProjectConfig(activeProjectSlug.value));

useHead(() => ({
  htmlAttrs: {
    dir: projectConfig.value.dir,
    lang: projectConfig.value.lang,
    class: `dir-${projectConfig.value.dir}`,
  },
}));
</script>