<!--
  Component: DocsSidebar
  Purpose: Renders a recursive tree sidebar for documentation navigation.
  Supports expandable/collapsible directory sections and highlights active file.
  Props:
    - items: Array of navigation nodes (files or directories)
    - currentPath: Path of the currently active file (with .md extension)
    - showTitle: Whether to display the section title
    - title: Title text for the sidebar section
    - expandedPaths: Set of directory paths that are currently expanded
  Events:
    - navigate: Emitted when a file is clicked, passes the file path
    - toggle: Emitted when a directory is expanded/collapsed, passes path and new state
  Flow:
    1. For each item: if it has children (subs), render as a collapsible directory with toggle button.
    2. If no children, render as a clickable file link.
    3. Recursively render children inside a sub-menu when expanded.
    4. Active file is highlighted by comparing item path (without .md) with currentPath (without .md).
-->
<template>
  <div class="sidebar-section">
    <h4 v-if="showTitle && title">{{ title }}</h4>
    <nav>
      <ul>
        <li v-for="item in items" :key="item.path" class="nav-item">
          <!-- Directory node with children -->
          <div v-if="item.subs && item.subs.length" class="section-header">
            <button class="toggle-btn" @click="toggleSection(item.path)">
              <span class="chevron">{{ isExpanded(item.path) ? "▼" : "▶" }}</span>
            </button>
            <span class="section-title">{{ item.title }}</span>
          </div>
          <!-- File (leaf) node -->
          <template v-else>
            <a
              href="#"
              :class="{ active: isActive(item.path) }"
              @click.prevent="handleClick(item.path)"
            >
              {{ item.title }}
            </a>
          </template>
          <!-- Recursive rendering of children when expanded -->
          <div v-if="item.subs && item.subs.length && isExpanded(item.path)" class="sub-menu">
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

// Check if the given item path matches the currently active file (ignoring .md extension)
function isActive(itemPath: string): boolean {
  const cleanCurrent = props.currentPath.replace(/\.md$/, "");
  const cleanItem = itemPath.replace(/\.md$/, "");
  return cleanItem === cleanCurrent;
}

// Check if a directory section is expanded (open)
function isExpanded(path: string): boolean {
  return props.expandedPaths?.has(path) ?? false;
}

// Toggle expand/collapse of a directory section
function toggleSection(path: string) {
  const newState = !isExpanded(path);
  emit("toggle", path, newState);
}

// Emit navigation event for a file node
function handleClick(path: string) {
  emit("navigate", path);
}

// Forward navigation event from child components
function handleNavigate(path: string) {
  emit("navigate", path);
}

// Forward toggle event from child components
function handleToggle(path: string, expanded: boolean) {
  emit("toggle", path, expanded);
}
</script>

<style scoped>
.sidebar-section {
  margin-bottom: 1rem;
}
.sidebar-section h4 {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #64748b;
  margin-bottom: 0.75rem;
  border-inline-start: 2px solid #cbd5e1;
  padding-inline-start: 0.5rem;
}
nav ul {
  list-style: none;
  padding-inline-start: 0;
}
.nav-item {
  margin-bottom: 0.25rem;
}
.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  cursor: pointer;
  user-select: none;
}
.toggle-btn {
  background: none;
  border: none;
  font-size: 0.8rem;
  cursor: pointer;
  padding: 0;
  color: #64748b;
  width: 20px;
  text-align: center;
}
.section-title {
  font-weight: 500;
  color: #334155;
}
nav a {
  display: block;
  padding: 0.5rem 0.75rem;
  color: #334155;
  text-decoration: none;
  border-radius: 0.5rem;
  transition: all 0.2s;
  font-size: 0.95rem;
  cursor: pointer;
}
nav a:hover,
nav a.active {
  background: #f1f5f9;
  color: #0f172a;
  font-weight: 500;
}
.sub-menu {
  padding-inline-start: 1rem;
}
</style>