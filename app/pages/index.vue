<template>
  <div class="home-page">
    <div class="home-container">
      <header class="home-hero">
        <div class="hero-badge">{{ ZDocsConfig.locale.home.badge }}</div>
        <h1 class="hero-title">{{ ZDocsConfig.locale.home.title }}</h1>
      </header>

      <section v-if="publicProjects.length" class="projects-grid">
        <NuxtLink
          v-for="project in publicProjects"
          :key="project.path"
          :to="`/docs${project.path}`"
          class="project-card"
        >
          <div class="card-top">
            <span class="project-lang">
              {{ (project.lang || ZDocsConfig.basic.lang).toUpperCase() }}
            </span>
            <svg
              class="card-arrow"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
          <h2 class="project-title">
            {{ project.title || project.path.replace(/^\//, "") }}
          </h2>
          <p v-if="project.description" class="project-desc">
            {{ project.description }}
          </p>
        </NuxtLink>
      </section>

      <div v-else class="empty-state">
        {{ ZDocsConfig.locale.common.contentNotFound }}
      </div>
    </div>

    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import AppFooter from "~/components/AppFooter.vue";
import { getPublicProjects, ZDocsConfig } from "~~/config";

const publicProjects = getPublicProjects();

useHead({
  title: ZDocsConfig.locale.common.home,
});
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 320px);
}

.home-container {
  flex: 1;
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
  padding: 4rem 1.25rem 3rem;
}

.home-hero {
  text-align: center;
  margin-bottom: 3.5rem;
}

.hero-badge {
  display: inline-block;
  padding: 0.3rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  border-radius: 999px;
  margin-bottom: 1rem;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.02em;
  margin: 0;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.project-card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 0.85rem;
  text-decoration: none;
  text-align: start;
  min-height: 140px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.project-card:hover {
  border-color: #93c5fd;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.06);
  transform: translateY(-2px);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.project-lang {
  font-size: 0.72rem;
  font-weight: 700;
  color: #475569;
  background: #f1f5f9;
  padding: 0.2rem 0.55rem;
  border-radius: 0.375rem;
  letter-spacing: 0.04em;
}

.card-arrow {
  color: #94a3b8;
  transition: transform 0.2s ease, color 0.2s ease;
}

.project-card:hover .card-arrow {
  color: #2563eb;
  transform: translateX(3px);
}

.project-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.45rem;
}

.project-desc {
  font-size: 0.88rem;
  color: #64748b;
  line-height: 1.6;
  margin: 0;
}

.empty-state {
  text-align: center;
  color: #64748b;
  padding: 4rem 1rem;
}

@media (max-width: 575.98px) {
  .home-container {
    padding: 2.5rem 1rem 2rem;
  }
  .hero-title {
    font-size: 2rem;
  }
}
</style>

<style>
[dir="rtl"] .card-arrow {
  transform: rotate(180deg);
}

[dir="rtl"] .project-card:hover .card-arrow {
  transform: rotate(180deg) translateX(3px);
}
</style>