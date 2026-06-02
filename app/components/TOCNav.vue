<!--
  Component: TOCNav
  Purpose: Renders a nested table of contents (TOC) from heading data.
           Highlights the currently active heading (based on scroll position)
           and automatically scrolls the TOC container to keep the active item visible.
  Props:
    - items: Array of TOC nodes (each with id, text, children)
    - activeId: ID of the currently active heading (from parent scroll observer)
  Events:
    - update:activeId: Emitted when user clicks a TOC link to scroll to that heading.
  Flow:
    1. Display nested list of TOC items.
    2. When user clicks a link, scroll to the corresponding heading and emit activeId.
    3. Watch activeId prop; when it changes, find the corresponding TOC link and
       scroll it into view within its scrollable container (.toc-wrapper or .toc-mobile-drawer).
-->
<template>
  <ul class="toc-list">
    <li v-for="item in items" :key="item.id">
      <a
        :href="`#${item.id}`"
        :class="{ active: activeId === item.id }"
        @click.prevent="scrollTo(item.id)"
      >
        {{ item.text }}
      </a>
      <TOCNav
        v-if="item.children && item.children.length"
        :items="item.children"
        :active-id="activeId"
        @update:active-id="$emit('update:activeId', $event)"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { watch, nextTick, onMounted } from 'vue';

const props = defineProps<{
  items: any[];
  activeId?: string;
}>();

const emit = defineEmits<{
  (e: 'update:activeId', id: string): void;
}>();

// Scroll the page to the heading with given id and emit the new activeId
function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    emit('update:activeId', id);
  }
}

// Scroll the TOC container so that the active link becomes visible
function scrollToActiveLink() {
  if (!props.activeId) return;
  nextTick(() => {
    const activeLink = document.querySelector(`.toc-list a[href="#${props.activeId}"]`);
    if (activeLink) {
      const scrollContainer = activeLink.closest('.toc-wrapper, .toc-mobile-drawer');
      if (scrollContainer) {
        const containerRect = scrollContainer.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const isVisible = linkRect.top >= containerRect.top && linkRect.bottom <= containerRect.bottom;
        if (!isVisible) {
          activeLink.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else {
        activeLink.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  });
}

// Watch for activeId changes (e.g., from scroll observer) and ensure the link is visible
watch(() => props.activeId, () => {
  scrollToActiveLink();
}, { immediate: true });

// Also run once after mount in case activeId was set before the DOM was ready
onMounted(() => {
  scrollToActiveLink();
});
</script>

<style scoped>
.toc-list {
  list-style: none;
  padding-inline-start: 0;
}
.toc-list li {
  margin-bottom: 0.25rem;
}
.toc-list a {
  text-decoration: none;
  color: #334155;
  font-size: 0.9rem;
  display: inline-block;
  padding: 0.2rem 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
}
.toc-list a:hover,
.toc-list a.active {
  background: #f1f5f9;
  color: #0f172a;
  font-weight: 500;
}
.toc-list .toc-list {
  padding-inline-start: 1rem;
}
</style>