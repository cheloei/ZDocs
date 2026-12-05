<template>
  <div class="sidebar-section">
    <h4 v-if="showTitle && title" class="sidebar-heading">{{ title }}</h4>
    <nav>
      <ul>
        <li v-for="item in items" :key="item.path" class="nav-item">
          <div
            v-if="item.subs && item.subs.length"
            class="section-header"
            :class="{ 'is-open': isExpanded(item.path) }"
            role="button"
            tabindex="0"
            @click="toggleSection(item.path)"
            @keydown.enter.prevent="toggleSection(item.path)"
          >
            <svg
              class="zdocs-chevron"
              :class="{ expanded: isExpanded(item.path) }"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span class="section-title">{{ item.title }}</span>
          </div>

          <template v-else>
            <a
              href="#"
              :class="{ active: isActive(item.path) }"
              @click.prevent="handleClick(item.path)"
            >
              {{ item.title }}
            </a>
          </template>

          <div
            v-if="item.subs && item.subs.length && isExpanded(item.path)"
            class="sub-menu"
          >
            <DocsSidebar
              :items="item.subs"
              :current-path="currentPath"
              :show-title="false"
              :expanded-paths="expandedPaths"
              @toggle="handleToggle"
              @navigate="handleNavigate"
            />
          </div>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup lang="ts">
import type { ZDocsProjectSectionsConfig } from "~~/types/config";

const props = defineProps<{
  items: ZDocsProjectSectionsConfig[];
  currentPath: string;
  showTitle?: boolean;
  title?: string;
  expandedPaths?: Set<string>;
}>();

const emit = defineEmits<{
  (e: "navigate", path: string): void;
  (e: "toggle", path: string, expanded: boolean): void;
}>();

function isActive(itemPath: string): boolean {
  const cleanCurrent = props.currentPath.replace(/\.md$/, "");
  const cleanItem = itemPath.replace(/\.md$/, "");
  return cleanItem === cleanCurrent;
}

function isExpanded(path: string): boolean {
  return props.expandedPaths?.has(path) ?? false;
}

function toggleSection(path: string) {
  emit("toggle", path, !isExpanded(path));
}

function handleClick(path: string) {
  emit("navigate", path);
}

function handleNavigate(path: string) {
  emit("navigate", path);
}

function handleToggle(path: string, expanded: boolean) {
  emit("toggle", path, expanded);
}
</script>

<style scoped>
.sidebar-section {
  width: 100%;
}

.sidebar-heading {
  font-size: 0.78rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.75rem;
  padding: 0 0.5rem 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 2px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  width: 100%;
  min-height: 38px;
  padding: 0.45rem 0.55rem;
  border-radius: 0.5rem;
  cursor: pointer;
  user-select: none;
  color: #334155;
  text-align: start;
  touch-action: manipulation;
  transition: background 0.15s ease, color 0.15s ease;
}

.section-header:hover {
  background: #eef2f6;
  color: #0f172a;
}

.section-header.is-open {
  color: #0f172a;
}

.zdocs-chevron {
  flex-shrink: 0;
  color: #94a3b8;
  transition: transform 0.2s ease, color 0.15s ease;
}

.zdocs-chevron.expanded {
  transform: rotate(90deg);
  color: #475569;
}

.section-title {
  flex: 1;
  min-width: 0;
  font-size: 0.87rem;
  font-weight: 600;
  line-height: 1.45;
  word-break: break-word;
}

nav a {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 36px;
  padding: 0.42rem 0.65rem;
  color: #475569;
  text-decoration: none;
  text-align: start;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  line-height: 1.5;
  word-break: break-word;
  touch-action: manipulation;
  transition: background 0.15s ease, color 0.15s ease;
}

nav a:hover {
  background: #eef2f6;
  color: #0f172a;
}

nav a.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
  box-shadow: inset 0 0 0 1px #dbeafe;
}

.sub-menu {
  margin-top: 2px;
  padding-inline-start: 0.55rem;
  margin-inline-start: 0.55rem;
  border-inline-start: 1px solid #e2e8f0;
}

@media (max-width: 991.98px) {
  .section-header,
  nav a {
    min-height: 44px;
    padding: 0.55rem 0.7rem;
  }
}
</style>

<style>
[dir="rtl"] .zdocs-chevron {
  transform: rotate(180deg);
}

[dir="rtl"] .zdocs-chevron.expanded {
  transform: rotate(90deg);
}
</style>