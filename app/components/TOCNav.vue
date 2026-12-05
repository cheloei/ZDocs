<template>
  <ul class="toc-list" :class="{ 'is-root': !isNested }">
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
        :is-nested="true"
        @update:active-id="$emit('update:activeId', $event)"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { watch, nextTick, onMounted } from "vue";

const props = defineProps<{
  items: any[];
  activeId?: string;
  isNested?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:activeId", id: string): void;
}>();

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    emit("update:activeId", id);
  }
}

function scrollToActiveLink() {
  if (props.isNested || !props.activeId || !import.meta.client) return;

  nextTick(() => {
    const escapedId = CSS.escape(props.activeId!);
    const activeLink = document.querySelector<HTMLElement>(
      `.toc-list a[href="#${escapedId}"]`
    );
    if (!activeLink) return;

    const scrollContainer = activeLink.closest<HTMLElement>(
      ".toc-desktop, .toc-mobile-drawer .drawer-body"
    );
    if (!scrollContainer) return;

    const containerRect = scrollContainer.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const isVisible =
      linkRect.top >= containerRect.top &&
      linkRect.bottom <= containerRect.bottom;

    if (!isVisible) {
      const targetTop =
        scrollContainer.scrollTop +
        (linkRect.top - containerRect.top) -
        scrollContainer.clientHeight / 2 +
        linkRect.height / 2;

      scrollContainer.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    }
  });
}

watch(() => props.activeId, scrollToActiveLink);

onMounted(() => {
  scrollToActiveLink();
});
</script>

<style scoped>
.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc-list.is-root {
  border-inline-start: 1px solid #e2e8f0;
}

.toc-list li {
  margin-bottom: 2px;
}

.toc-list a {
  display: flex;
  align-items: center;
  min-height: 32px;
  text-decoration: none;
  text-align: start;
  color: #64748b;
  font-size: 0.82rem;
  line-height: 1.5;
  padding: 0.25rem 0.65rem;
  margin-inline-start: -1px;
  border-inline-start: 2px solid transparent;
  word-break: break-word;
  touch-action: manipulation;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.toc-list a:hover {
  color: #0f172a;
}

.toc-list a.active {
  color: #2563eb;
  font-weight: 600;
  border-inline-start-color: #2563eb;
}

.toc-list .toc-list {
  padding-inline-start: 0.6rem;
}

.toc-list .toc-list a {
  margin-inline-start: 0;
  border-inline-start: none;
}

@media (max-width: 1199.98px) {
  .toc-list a {
    min-height: 44px;
    padding: 0.45rem 0.75rem;
    font-size: 0.88rem;
  }
}
</style>