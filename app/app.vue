<template>
  <NuxtLayout>
    <NuxtPage :key="route.fullPath" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { ZDocsConfig } from "~~/config";

const route = useRoute();
useHead({
  htmlAttrs: {
    dir: ZDocsConfig.basic.dir,
    lang: ZDocsConfig.basic.lang,
    class: `dir-${ZDocsConfig.basic.dir}`,
  },
});
</script>