<template>
  <div class="docs-container">
    <!-- Mobile/Tablet Top Bar -->
    <header class="mobile-topbar d-xl-none">
      <button class="topbar-btn d-lg-none" type="button" @click="sidebarOpen = true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <span>{{ locale.navigation.menu }}</span>
      </button>

      <span class="topbar-title d-lg-none">{{ menuTitle }}</span>

      <button v-if="tocItems.length" class="topbar-btn toc-btn" type="button" @click="tocMobileOpen = true">
        <span>{{ locale.navigation.tableOfContents }}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      </button>
    </header>

    <!-- Fixed Desktop Sidebar -->
    <aside class="sidebar d-none d-lg-flex">
      <div class="sidebar-top">
        <NuxtLink to="/" class="home-link" :title="locale.common.home">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </NuxtLink>
        <span class="project-brand">{{ menuTitle }}</span>
      </div>

      <div class="sidebar-scroll">
        <DocsSidebar :items="menuSubs" :current-path="currentFilePath" :show-title="false"
          :expanded-paths="expandedSections" @toggle="onToggleSection" @navigate="navigateToFile" />
        <div v-if="menuError" class="status-msg">{{ menuError }}</div>
        <div v-if="!menuSubs.length && !menuError" class="status-msg">
          {{ locale.common.menuLoading }}
        </div>
      </div>
    </aside>

    <!-- Mobile Sidebar Drawer -->
    <Teleport to="body">
      <div v-if="sidebarOpen" class="drawer-overlay d-lg-none" @click.self="sidebarOpen = false">
        <aside class="sidebar-mobile">
          <div class="drawer-header">
            <div class="drawer-brand">
              <NuxtLink to="/" class="home-link" :title="locale.common.home" @click="sidebarOpen = false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </NuxtLink>
              <span class="drawer-title">{{ menuTitle }}</span>
            </div>
            <button class="close-btn" type="button" @click="sidebarOpen = false">✕</button>
          </div>
          <div class="drawer-body">
            <DocsSidebar :items="menuSubs" :current-path="currentFilePath" :show-title="false"
              :expanded-paths="expandedSections" @toggle="onToggleSection" @navigate="closeSidebarAndNavigate" />
            <div v-if="menuError" class="status-msg">{{ menuError }}</div>
          </div>
        </aside>
      </div>
    </Teleport>

    <!-- Main Content -->
    <main class="main-content">
      <div class="content-inner">
        <div v-if="pageLoading && !activeContent" class="content-skeleton" role="status"
          :aria-label="locale.common.loading">
          <div class="skeleton-bar skeleton-title" />
          <div class="skeleton-bar skeleton-line w-75" />
          <div class="skeleton-bar skeleton-line w-100" />
          <div class="skeleton-bar skeleton-line w-90" />
          <div class="skeleton-bar skeleton-block" />
          <div class="skeleton-bar skeleton-subtitle" />
          <div class="skeleton-bar skeleton-line w-100" />
          <div class="skeleton-bar skeleton-line w-85" />
          <div class="skeleton-bar skeleton-line w-60" />
        </div>

        <template v-else-if="currentFilePath && (activeContent || isStreaming)">
          <MarkdownRenderer :content="activeContent" :sanitize="true" :toc-depth="4" @toc-updated="updateTOC" />

          <nav v-if="prevPage || nextPage" class="pager-nav">
            <button v-if="prevPage" class="pager-card prev" type="button" @click="goPrev">
              <span class="pager-label">
                {{ isRtl ? "→" : "←" }} {{ locale.navigation.previous }}
              </span>
              <span class="pager-title">{{ prevPage.title }}</span>
            </button>
            <div v-else class="pager-spacer" />

            <button v-if="nextPage" class="pager-card next" type="button" @click="goNext">
              <span class="pager-label">
                {{ locale.navigation.next }} {{ isRtl ? "←" : "→" }}
              </span>
              <span class="pager-title">{{ nextPage.title }}</span>
            </button>
            <div v-else class="pager-spacer" />
          </nav>
        </template>

        <div v-else class="status-msg">
          {{ locale.common.contentNotFound }}
        </div>
      </div>

      <AppFooter />
    </main>

    <!-- Fixed Desktop TOC -->
    <aside class="toc-desktop d-none d-xl-flex">
      <div v-if="tocItems.length" class="toc-inner">
        <div class="toc-title">{{ locale.navigation.tableOfContents }}</div>
        <TOCNav :items="tocItems" :active-id="activeTocId" @update:active-id="activeTocId = $event" />
      </div>
    </aside>

    <!-- Mobile TOC Drawer -->
    <Teleport to="body">
      <div v-if="tocMobileOpen" class="drawer-overlay d-xl-none" @click.self="tocMobileOpen = false">
        <div class="toc-mobile-drawer">
          <div class="drawer-header">
            <span class="drawer-title">{{ locale.navigation.tableOfContents }}</span>
            <button class="close-btn" type="button" @click="tocMobileOpen = false">✕</button>
          </div>
          <div class="drawer-body">
            <TOCNav :items="tocItems" :active-id="activeTocId" @update:active-id="activeTocId = $event"
              @click="tocMobileOpen = false" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "#app";
import AppFooter from "~/components/AppFooter.vue";
import MarkdownRenderer from "~/components/MarkdownRenderer.vue";
import TOCNav from "~/components/TOCNav.vue";
import DocsSidebar from "~/components/DocsSidebar.vue";
import { useDocsStream } from "~/composables/useDocsStream";
import { resolveProjectConfig, ZDocsConfig } from "~~/config";
import type { ZDocsProjectSectionsConfig } from "~~/types/config";

const route = useRoute();
const router = useRouter();
const baseURL = useRuntimeConfig().app.baseURL.replace(/\/$/, "");

const rawSlug = computed(() => {
  const slug = route.params.slug;
  return Array.isArray(slug) ? slug.join("/") : slug || "";
});
const rootDir = computed(() => rawSlug.value.split("/")[0] || "");
const targetFileFromUrl = computed(() =>
  rawSlug.value.endsWith(".md") ? rawSlug.value : null
);

const projectConfig = computed(() => resolveProjectConfig(rootDir.value));
const locale = computed(() => projectConfig.value.locale);
const isRtl = computed(() => projectConfig.value.dir === "rtl");

const {
  content: streamContent,
  isStreaming,
  loadMarkdown,
  abort: abortStream,
} = useDocsStream();

const sidebarOpen = ref(false);
const tocMobileOpen = ref(false);
const tocItems = ref<any[]>([]);
const expandedSections = ref<Set<string>>(new Set());
const activeTocId = ref("");
const pageLoading = ref(false);
const useStreamMode = ref(false);

let scrollHandler: (() => void) | null = null;
let rafId: number | null = null;

const requestFetch = useRequestFetch();
const requestOrigin = import.meta.server ? useRequestURL().origin : "";

async function fetchStatic<T>(url: string, asText = false): Promise<T> {
  const options: any = asText ? { responseType: "text" } : {};
  try {
    return await requestFetch<T>(url, options);
  } catch {
    if (import.meta.server && requestOrigin) {
      return await $fetch<T>(url, { ...options, baseURL: requestOrigin });
    }
    throw new Error(`Failed to fetch ${url}`);
  }
}

function findFirstMdFile(node: ZDocsProjectSectionsConfig): string | null {
  if (!node.subs || node.subs.length === 0) {
    return node.path.endsWith(".md") ? node.path : null;
  }
  for (const child of node.subs) {
    const found = findFirstMdFile(child);
    if (found) return found;
  }
  return null;
}

function flattenMenuItems(
  node: ZDocsProjectSectionsConfig
): { path: string; title: string }[] {
  if (node.subs && node.subs.length > 0) {
    return node.subs.flatMap((child) => flattenMenuItems(child));
  }
  if (node.path.endsWith(".md")) {
    return [{ path: node.path, title: node.title }];
  }
  return [];
}

function extractDescription(markdown: string): string {
  if (!markdown) return "";
  for (const line of markdown.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("```") ||
      trimmed.startsWith("---")
    ) {
      continue;
    }
    const clean = trimmed.replace(/[`*_~[\]()>#-]/g, "").trim();
    if (clean.length > 20) return clean.slice(0, 160);
  }
  return "";
}

// SSR-friendly initial data load (serialized in Nuxt payload for SEO & hydration)
const { data: initialData } = await useAsyncData(
  `zdocs-${rawSlug.value}`,
  async () => {
    const slug = rootDir.value;
    if (!slug) return { menu: null, filePath: "", content: "", menuError: "" };

    let loadedMenu: ZDocsProjectSectionsConfig | null = null;
    let menuErr = "";

    try {
      const menuUrl = `${baseURL}${ZDocsConfig.content.publicBasePath}/menus/${slug}.json`;
      loadedMenu = await fetchStatic<ZDocsProjectSectionsConfig>(menuUrl);
    } catch {
      menuErr = locale.value.error.pageNotFound;
      return { menu: null, filePath: "", content: "", menuError: menuErr };
    }

    let filePath = targetFileFromUrl.value;
    if (!filePath && loadedMenu) {
      filePath = findFirstMdFile(loadedMenu);
    }

    let content = "";
    if (filePath && (import.meta.server || projectConfig.value.ssr)) {
      try {
        const contentUrl = `${baseURL}${ZDocsConfig.content.publicBasePath}/content/${filePath}`;
        content = await fetchStatic<string>(contentUrl, true);
      } catch {
        content = "";
      }
    }

    return {
      menu: loadedMenu,
      filePath: filePath || "",
      content,
      menuError: menuErr,
    };
  }
);

const menu = ref<ZDocsProjectSectionsConfig | null>(initialData.value?.menu ?? null);
const menuError = ref(initialData.value?.menuError ?? "");
const currentFilePath = ref(initialData.value?.filePath ?? "");
const ssrContent = ref(initialData.value?.content ?? "");
const loadedProjectSlug = ref(menu.value ? rootDir.value : "");

const activeContent = computed(() =>
  useStreamMode.value ? streamContent.value : ssrContent.value
);

const menuSubs = computed(() => menu.value?.subs || []);
const menuTitle = computed(
  () => menu.value?.title || rootDir.value || locale.value.common.docs
);
const allPagesFlat = computed(() =>
  menu.value ? flattenMenuItems(menu.value) : []
);

const currentIdx = computed(() => {
  if (!currentFilePath.value) return -1;
  return allPagesFlat.value.findIndex((p) => p.path === currentFilePath.value);
});

const currentPageTitle = computed(() => {
  if (currentIdx.value >= 0) return allPagesFlat.value[currentIdx.value].title;
  return menuTitle.value;
});

const metaDescription = computed(
  () =>
    extractDescription(activeContent.value) ||
    projectConfig.value.project?.description ||
    currentPageTitle.value
);

useSeoMeta({
  title: () => currentPageTitle.value,
  description: () => metaDescription.value,
  ogTitle: () => currentPageTitle.value,
  ogDescription: () => metaDescription.value,
});

const prevPage = computed(() =>
  currentIdx.value > 0 ? allPagesFlat.value[currentIdx.value - 1] : null
);
const nextPage = computed(() =>
  currentIdx.value >= 0 && currentIdx.value < allPagesFlat.value.length - 1
    ? allPagesFlat.value[currentIdx.value + 1]
    : null
);

function expandPathToActiveFile(filePath: string) {
  if (!menu.value || !filePath) return;
  const target = filePath.replace(/\.md$/, "");
  const toExpand: string[] = [];

  function collect(node: ZDocsProjectSectionsConfig): boolean {
    const nodePath = node.path.replace(/\.md$/, "");
    if (nodePath === target) return true;
    if (node.subs) {
      for (const child of node.subs) {
        if (collect(child)) {
          toExpand.push(node.path);
          return true;
        }
      }
    }
    return false;
  }

  for (const child of menu.value.subs || []) {
    if (collect(child)) break;
  }
  expandedSections.value = new Set(toExpand);
}

expandPathToActiveFile(currentFilePath.value);

function onToggleSection(path: string, expanded: boolean) {
  const newSet = new Set(expandedSections.value);
  expanded ? newSet.add(path) : newSet.delete(path);
  expandedSections.value = newSet;
}

async function navigateToFile(filePath: string) {
  if (!filePath) return;
  await router.push(`/docs/${filePath}`);
}

async function closeSidebarAndNavigate(filePath: string) {
  sidebarOpen.value = false;
  await navigateToFile(filePath);
}

async function goPrev() {
  if (prevPage.value) await navigateToFile(prevPage.value.path);
}

async function goNext() {
  if (nextPage.value) await navigateToFile(nextPage.value.path);
}

function updateTOC(newToc: any[]) {
  tocItems.value = newToc;
  nextTick(() => updateActiveHeading());
}

function updateActiveHeading() {
  if (!import.meta.client) return;
  const headings = document.querySelectorAll(
    ".markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4"
  );
  if (!headings.length) return;

  let bestId = "";
  let bestPos = -Infinity;
  const activeThreshold = window.scrollY + 120;

  for (const heading of headings) {
    const rect = heading.getBoundingClientRect();
    const headingTop = rect.top + window.scrollY;
    if (headingTop <= activeThreshold && headingTop > bestPos) {
      bestPos = headingTop;
      bestId = heading.id;
    }
  }

  if (bestId && activeTocId.value !== bestId) {
    activeTocId.value = bestId;
  }
}

function onScroll() {
  if (rafId !== null) return;
  rafId = requestAnimationFrame(() => {
    updateActiveHeading();
    rafId = null;
  });
}

function setupScrollHighlight() {
  if (!import.meta.client) return;
  if (scrollHandler) window.removeEventListener("scroll", scrollHandler);
  scrollHandler = onScroll;
  window.addEventListener("scroll", scrollHandler, { passive: true });
  updateActiveHeading();
}

function cleanupScrollHighlight() {
  if (!import.meta.client) return;
  if (scrollHandler) {
    window.removeEventListener("scroll", scrollHandler);
    scrollHandler = null;
  }
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

async function loadClientRoute() {
  const slug = rawSlug.value;
  if (!slug) return;
  pageLoading.value = true;
  useStreamMode.value = true;
  tocItems.value = [];

  try {
    if (loadedProjectSlug.value !== rootDir.value) {
      try {
        const menuUrl = `${baseURL}${ZDocsConfig.content.publicBasePath}/menus/${rootDir.value}.json`;
        menu.value = await $fetch<ZDocsProjectSectionsConfig>(menuUrl);
        menuError.value = "";
        loadedProjectSlug.value = rootDir.value;
      } catch {
        menu.value = null;
        menuError.value = locale.value.error.pageNotFound;
      }
    }

    let fileToLoad = targetFileFromUrl.value;
    if (!fileToLoad && menu.value) {
      fileToLoad = findFirstMdFile(menu.value);
      if (fileToLoad) {
        await router.replace(`/docs/${fileToLoad}`);
        return;
      }
    }

    if (fileToLoad) {
      currentFilePath.value = fileToLoad;
      expandPathToActiveFile(fileToLoad);
      await loadMarkdown(fileToLoad);
      await nextTick();
      cleanupScrollHighlight();
      setupScrollHighlight();
    } else {
      currentFilePath.value = "";
      streamContent.value = "";
    }
  } finally {
    pageLoading.value = false;
    tocMobileOpen.value = false;
  }
}

onMounted(async () => {
  if (!menu.value) {
    await loadClientRoute();
    return;
  }

  if (!targetFileFromUrl.value && currentFilePath.value) {
    await router.replace(`/docs/${currentFilePath.value}`);
    return;
  }

  if (currentFilePath.value && !ssrContent.value) {
    await loadClientRoute();
  } else {
    setupScrollHighlight();
  }
});

watch(
  () => rawSlug.value,
  () => {
    if (import.meta.client) {
      loadClientRoute();
    }
  }
);

onUnmounted(() => {
  abortStream();
  cleanupScrollHighlight();
});
</script>

<style scoped>
.docs-container {
  position: relative;
  min-height: 100vh;
  background: #ffffff;
  overflow-x: clip;
}

.mobile-topbar {
  position: fixed;
  top: 0;
  inset-inline: 0;
  height: 58px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0.85rem;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e2e8f0;
  z-index: 95;
}

@media (min-width: 992px) and (max-width: 1199.98px) {
  .mobile-topbar {
    inset-inline-start: 300px;
  }
}

.topbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 190px);
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
}

.topbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 40px;
  padding: 0.45rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: #334155;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.55rem;
  cursor: pointer;
  touch-action: manipulation;
  transition: background 0.15s ease, color 0.15s ease;
}

.topbar-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.toc-btn {
  margin-inline-start: auto;
}

.sidebar {
  position: fixed;
  top: 0;
  bottom: 0;
  inset-inline-start: 0;
  width: 300px;
  flex-direction: column;
  background: #f8fafc;
  border-inline-end: 1px solid #e2e8f0;
  z-index: 100;
}

.sidebar-top {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.9rem 1rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  flex-shrink: 0;
}

.home-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 0.5rem;
  color: #64748b;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  text-decoration: none;
  flex-shrink: 0;
  touch-action: manipulation;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.home-link:hover {
  color: #2563eb;
  border-color: #bfdbfe;
}

.project-brand {
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 0.85rem 0.65rem 2rem;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.toc-desktop {
  position: fixed;
  top: 0;
  bottom: 0;
  inset-inline-end: 0;
  width: 248px;
  flex-direction: column;
  background: #ffffff;
  border-inline-start: 1px solid #f1f5f9;
  overflow-y: auto;
  z-index: 90;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.toc-inner {
  padding: 1.75rem 1rem 2rem;
}

.toc-title {
  font-size: 0.76rem;
  font-weight: 700;
  color: #475569;
  margin-bottom: 0.75rem;
  padding-inline-start: 0.25rem;
}

.sidebar-scroll::-webkit-scrollbar,
.toc-desktop::-webkit-scrollbar,
.drawer-body::-webkit-scrollbar {
  width: 5px;
}

.sidebar-scroll::-webkit-scrollbar-thumb,
.toc-desktop::-webkit-scrollbar-thumb,
.drawer-body::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}

.sidebar-scroll::-webkit-scrollbar-track,
.toc-desktop::-webkit-scrollbar-track,
.drawer-body::-webkit-scrollbar-track {
  background: transparent;
}

.main-content {
  min-height: 100vh;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  padding-top: 58px;
}

@media (min-width: 992px) {
  .main-content {
    margin-inline-start: 300px;
  }
}

@media (min-width: 1200px) {
  .main-content {
    padding-top: 0;
    margin-inline-end: 248px;
  }
}

.content-inner {
  flex: 1;
  width: 100%;
  max-width: 840px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem 3rem;
  box-sizing: border-box;
}

.content-skeleton {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.skeleton-bar {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.4s ease-in-out infinite;
  border-radius: 0.45rem;
}

.skeleton-title {
  height: 2.1rem;
  width: 55%;
  margin-bottom: 0.75rem;
}

.skeleton-subtitle {
  height: 1.45rem;
  width: 40%;
  margin-top: 1.25rem;
  margin-bottom: 0.25rem;
}

.skeleton-line {
  height: 0.95rem;
}

.skeleton-block {
  height: 7rem;
  width: 100%;
  border-radius: 0.75rem;
  margin: 0.75rem 0;
}

.w-100 {
  width: 100%;
}

.w-90 {
  width: 90%;
}

.w-85 {
  width: 85%;
}

.w-75 {
  width: 75%;
}

.w-60 {
  width: 60%;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@media (max-width: 768px) {
  .content-skeleton {
    padding: 1rem;
  }
}

.pager-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.pager-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.25rem;
  min-height: 64px;
  padding: 0.9rem 1.1rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  text-align: start;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
}

.pager-card.next {
  text-align: end;
}

.pager-card:hover {
  border-color: #93c5fd;
  background: #f8fafc;
  transform: translateY(-1px);
}

.pager-label {
  font-size: 0.75rem;
  color: #64748b;
}

.pager-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
}

@media (max-width: 575.98px) {
  .pager-nav {
    grid-template-columns: 1fr;
  }

  .pager-spacer {
    display: none;
  }
}

.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(2px);
  z-index: 1100;
}

.sidebar-mobile,
.toc-mobile-drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  width: 300px;
  max-width: 86vw;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.14);
}

.sidebar-mobile {
  inset-inline-start: 0;
}

.toc-mobile-drawer {
  inset-inline-end: 0;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.9rem;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.drawer-brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.drawer-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 0.85rem 0.65rem 1.5rem;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: #64748b;
  border-radius: 0.5rem;
  flex-shrink: 0;
  touch-action: manipulation;
}

.close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.status-msg {
  text-align: center;
  padding: 3rem 1rem;
  font-size: 0.9rem;
  color: #64748b;
}
</style>