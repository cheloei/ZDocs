<!--
  Page: docs/[...slug].vue
  Purpose: Dynamic documentation page with sidebar navigation, markdown rendering,
           table of contents, and responsive design (Bootstrap-based).
  Features:
    - Fetches menu structure from `/api/menu/:path` and content from `/api/content/:path`
    - Supports nested sidebar with expandable sections and active file highlighting
    - Automatic TOC generation from markdown headings with scroll-spy highlighting
    - Prev/Next navigation based on flattened list of all markdown files
    - Fully responsive: desktop sidebar, mobile slide-out sidebar, mobile TOC drawer
    - Uses Bootstrap 5 for grid and components, with custom theming
  Flow:
    1. Extract slug from URL (supports catch‑all route).
    2. Load root menu once (e.g., `/api/menu/justspain`).
    3. Determine file to load: either from URL (if ends with .md) or first .md file in menu.
    4. Load markdown content (streamed as plain text) and render via MarkdownRenderer.
    5. Set up scroll listener for TOC highlighting.
    6. Expand sidebar sections to show active file's ancestors.
    7. Handle route changes (manual URL or navigation).
-->
<template>
  <div class="docs-container">
    <!-- Desktop Sidebar (visible on lg and up) -->
    <aside class="sidebar d-none d-lg-block">
      <div class="sidebar-sticky">
        <DocsSidebar
          :items="menuSubs"
          :current-path="currentFilePath"
          :show-title="true"
          :title="menuTitle"
          :expanded-paths="expandedSections"
          @toggle="onToggleSection"
          @navigate="navigateToFile"
        />
        <div v-if="menuError" class="error-msg">{{ menuError }}</div>
        <div v-if="!menuSubs.length && !menuError" class="loading-sidebar">{{ ZDocsConfig.locale.common.menuLoading }}</div>
      </div>
    </aside>

    <!-- Mobile Sidebar (slide‑in drawer) -->
    <aside class="sidebar-mobile d-lg-none" :class="{ open: sidebarOpen }">
      <div class="sidebar-sticky">
        <div class="sidebar-header">
          <h5>{{ menuTitle }}</h5>
          <button class="btn-close" @click="sidebarOpen = false"></button>
        </div>
        <DocsSidebar
          :items="menuSubs"
          :current-path="currentFilePath"
          :show-title="false"
          :expanded-paths="expandedSections"
          @toggle="onToggleSection"
          @navigate="closeSidebarAndNavigate"
        />
        <div v-if="menuError" class="error-msg">{{ menuError }}</div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <div class="container-fluid">
        <div class="row">
          <div class="col-12 mx-auto">
            <div class="content-inner">
              <div v-if="pageLoading" class="loading">{{ ZDocsConfig.locale.common.loading }}</div>
              <div v-else-if="currentFile">
                <!-- Render markdown content -->
                <MarkdownRenderer
                  :content="currentFile.content"
                  :sanitize="true"
                  :toc-depth="4"
                  @toc-updated="updateTOC"
                />

                <!-- Desktop Table of Contents (visible on xl and up) -->
                <div v-if="tocItems.length" class="toc-desktop d-none d-xl-block">
                  <div class="toc-title">{{ ZDocsConfig.locale.navigation.tableOfContents }}</div>
                  <TOCNav
                    :items="tocItems"
                    :active-id="activeTocId"
                    @update:active-id="activeTocId = $event"
                  />
                </div>

                <!-- Mobile TOC Button (visible below xl) -->
                <button v-if="tocItems.length" class="btn btn-primary toc-mobile-toggle d-xl-none" @click="tocMobileOpen = true">
                  📑 {{ ZDocsConfig.locale.navigation.tableOfContents }}
                </button>

                <!-- Mobile TOC Drawer -->
                <Teleport to="body">
                  <div v-if="tocMobileOpen" class="toc-mobile-overlay" @click.self="tocMobileOpen = false">
                    <div class="toc-mobile-drawer">
                      <div class="toc-mobile-header">
                        <span>{{ ZDocsConfig.locale.navigation.tableOfContents }}</span>
                        <button class="close-btn" @click="tocMobileOpen = false">✕</button>
                      </div>
                      <TOCNav
                        :items="tocItems"
                        :active-id="activeTocId"
                        @update:active-id="activeTocId = $event"
                        @click="tocMobileOpen = false"
                      />
                    </div>
                  </div>
                </Teleport>

                <!-- Prev / Next Buttons -->
                <div class="nav-buttons d-flex justify-content-between mt-5 pt-3 border-top">
                  <button class="btn btn-outline-secondary" :disabled="!prevPage" @click="goPrev">
                    → {{ ZDocsConfig.locale.navigation.previous }}
                  </button>
                  <button class="btn btn-outline-secondary" :disabled="!nextPage" @click="goNext">
                    {{ ZDocsConfig.locale.navigation.next }} ←
                  </button>
                </div>
              </div>
              <div v-else class="error-msg">{{ ZDocsConfig.locale.common.contentNotFound }}</div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Mobile Menu Button (bottom left, but using right for RTL compatibility) -->
    <button class="btn btn-primary menu-toggle d-lg-none" @click="sidebarOpen = true">
      ☰ {{ ZDocsConfig.locale.navigation.menu }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted } from "vue";
import { useRoute, useRouter } from "#app";
import axios from "axios";
import MarkdownRenderer from "~/components/MarkdownRenderer.vue";
import TOCNav from "~/components/TOCNav.vue";
import DocsSidebar from "~/components/DocsSidebar.vue";
import { ZDocsConfig } from "~~/config";
import type { ZDocsProjectSectionsConfig } from "~~/types/config";
import type { FileContent } from "~~/types/dto/docs/fileContent";
import type responseDTO from "~~/types/dto/common/responseDTO";

const route = useRoute();
const router = useRouter();

// ---------- Slug handling ----------
const rawSlug = computed(() => {
  const slug = route.params.slug;
  return Array.isArray(slug) ? slug.join("/") : slug || "";
});

const rootDir = computed(() => rawSlug.value.split("/")[0] || "");
const targetFileFromUrl = computed(() => (rawSlug.value.endsWith(".md") ? rawSlug.value : null));

// ---------- State ----------
const menu = ref<ZDocsProjectSectionsConfig | null>(null);
const currentFile = ref<FileContent | null>(null);
const pageLoading = ref(true);
const sidebarOpen = ref(false);
const tocMobileOpen = ref(false);
const tocItems = ref<any[]>([]);
const allPagesFlat = ref<{ path: string; title: string }[]>([]);
const menuError = ref("");
const menuLoaded = ref(false);
const expandedSections = ref<Set<string>>(new Set());
const activeTocId = ref<string>("");

let scrollHandler: (() => void) | null = null;
let rafId: number | null = null;

const menuSubs = computed(() => menu.value?.subs || []);
const currentFilePath = computed(() => currentFile.value?.path || "");
const menuTitle = computed(() => menu.value?.title || rootDir.value || "Docs");

// ---------- Helper: extract title from markdown content ----------
function extractTitleFromMarkdown(content: string, fallbackPath: string): string {
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed !== "") {
      let title = trimmed;
      if (title.startsWith("#")) {
        title = title.replace(/^#+\s*/, "");
      }
      return title;
    }
  }
  // fallback: use filename without extension
  const parts = fallbackPath.split("/");
  const fileName = parts.pop() || fallbackPath;
  return fileName.replace(/\.md$/, "");
}

// ---------- Flatten menu for prev/next ----------
function flattenMenuItems(node: ZDocsProjectSectionsConfig): { path: string; title: string }[] {
  if (node.subs && node.subs.length > 0) {
    return node.subs.flatMap(child => flattenMenuItems(child));
  }
  if (node.path.endsWith(".md")) {
    return [{ path: node.path, title: node.title }];
  }
  return [];
}

function updateFlatList() {
  allPagesFlat.value = menu.value ? flattenMenuItems(menu.value) : [];
}

const currentIdx = computed(() => {
  if (!currentFile.value?.path) return -1;
  return allPagesFlat.value.findIndex(p => p.path === currentFile.value.path);
});

const prevPage = computed(() => (currentIdx.value > 0 ? allPagesFlat.value[currentIdx.value - 1] : null));
const nextPage = computed(() =>
  currentIdx.value >= 0 && currentIdx.value < allPagesFlat.value.length - 1
    ? allPagesFlat.value[currentIdx.value + 1]
    : null
);

// ---------- API calls (using axios) ----------
async function loadRootMenu() {
  if (!rootDir.value) return;
  try {
    const res = await axios.get<responseDTO<ZDocsProjectSectionsConfig[]>>(`/api/menu/${rootDir.value}`);
    if (res.data.success && res.data.data && res.data.data.length > 0) {
      menu.value = res.data.data[0];
      updateFlatList();
      menuError.value = "";
      menuLoaded.value = true;
    } else {
      menu.value = null;
      menuError.value = res.data.error!;
    }
  } catch(e: any) {
    menu.value = null;
    menuError.value = e.response.data.error;
  }
}

async function loadContentOnly(filePath: string) {
  try {
    // Streamed content returns plain text/markdown
    const res = await axios.get<string>(`/api/content/${filePath}`, {
      responseType: "text",
    });
    const content = res.data;
    const title = extractTitleFromMarkdown(content, filePath);
    currentFile.value = {
      path: filePath,
      title,
      content,
    };
  } catch {
    currentFile.value = null;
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

// ---------- Auto‑expand sidebar sections to show active file's ancestors ----------
function expandPathToActiveFile(filePath: string) {
  if (!menu.value) return;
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

function onToggleSection(path: string, expanded: boolean) {
  const newSet = new Set(expandedSections.value);
  expanded ? newSet.add(path) : newSet.delete(path);
  expandedSections.value = newSet;
}

// ---------- Navigation ----------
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
}

// ---------- Scroll‑based TOC highlighting ----------
function updateActiveHeading() {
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
  if (scrollHandler) {
    window.removeEventListener("scroll", scrollHandler);
  }
  scrollHandler = onScroll;
  window.addEventListener("scroll", scrollHandler);
  updateActiveHeading();
}

function cleanupScrollHighlight() {
  if (scrollHandler) {
    window.removeEventListener("scroll", scrollHandler);
    scrollHandler = null;
  }
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

// ---------- Route change handler ----------
async function handleRouteChange() {
  const slug = rawSlug.value;
  if (!slug) return;
  pageLoading.value = true;
  try {
    if (!menuLoaded.value) await loadRootMenu();
    let fileToLoad = targetFileFromUrl.value;
    if (!fileToLoad && menu.value) {
      fileToLoad = findFirstMdFile(menu.value);
      if (fileToLoad) {
        await router.replace(`/docs/${fileToLoad}`);
        return;
      }
    }
    if (fileToLoad) {
      await loadContentOnly(fileToLoad);
      expandPathToActiveFile(fileToLoad);
      await nextTick();
      cleanupScrollHighlight();
      setupScrollHighlight();
    } else {
      currentFile.value = null;
    }
  } catch (err) {
    console.error(err);
    currentFile.value = null;
  } finally {
    pageLoading.value = false;
    tocMobileOpen.value = false;
  }
}

// ---------- Watchers & lifecycle ----------
watch(() => rawSlug.value, handleRouteChange, { immediate: true });
watch(() => currentFile.value, async () => {
  await nextTick();
  cleanupScrollHighlight();
  setupScrollHighlight();
});

onUnmounted(() => {
  cleanupScrollHighlight();
});
</script>

<style scoped>
.docs-container {
  position: relative;
  min-height: 100vh;
}

/* Desktop Sidebar */
.sidebar {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 280px;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  overflow-y: auto;
  padding: 2rem 1rem;
  z-index: 100;
  box-shadow: 0 0 10px rgba(0,0,0,0.02);
}

/* Mobile Sidebar (slide‑in) */
.sidebar-mobile {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 280px;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  overflow-y: auto;
  padding: 1rem;
  z-index: 1050;
  transform: translateX(100%);
  transition: transform 0.3s ease;
  box-shadow: -2px 0 8px rgba(0,0,0,0.1);
}
.sidebar-mobile.open {
  transform: translateX(0);
}
.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
}
.sidebar-header .btn-close {
  margin: 0;
}

/* Main Content */
.main-content {
  min-height: 100vh;
  background: white;
  transition: margin 0.3s ease;
}
@media (min-width: 992px) {
  .main-content {
    margin-right: 280px;
  }
}
@media (min-width: 1200px) {
  .main-content {
    margin-left: 300px; /* space for desktop TOC */
  }
}
.content-inner {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Desktop Table of Contents */
.toc-desktop {
  position: fixed;
  left: 2rem;
  top: 2rem;
  width: 260px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1rem;
  max-height: 80vh;
  overflow-y: auto;
  z-index: 90;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
.toc-title {
  font-weight: bold;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  color: #3b82f6;
  border-right: 2px solid #cbd5e1;
  padding-right: 0.5rem;
}

/* Mobile TOC Drawer */
.toc-mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 1100;
  backdrop-filter: blur(2px);
}
.toc-mobile-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background: white;
  box-shadow: 2px 0 12px rgba(0,0,0,0.1);
  padding: 1rem;
  overflow-y: auto;
}
.toc-mobile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 0.5rem;
  margin-bottom: 1rem;
  font-weight: bold;
  color: #3b82f6;
}
.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #64748b;
  line-height: 1;
}
.close-btn:hover { color: #ef4444; }

/* Mobile Buttons (positioned to avoid conflict with prev/next) */
.toc-mobile-toggle {
  position: fixed;
  top: 2rem;
  left: 1rem;
  z-index: 95;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.menu-toggle {
  position: fixed;
  top: 2rem;
  right: 1rem;
  z-index: 95;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.loading, .error-msg, .loading-sidebar {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

@media (max-width: 1199.98px) {
  .toc-desktop {
    display: none;
  }
}
@media (max-width: 991.98px) {
  .main-content.content-shifted {
    opacity: 0.5;
    pointer-events: none;
  }
}
</style>