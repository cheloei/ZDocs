<!--
  Page: error.vue
  Purpose: Global error page for Nuxt 3 (handles client-side errors and SSR errors).
           Displays user‑friendly error messages with status code, icon, and optional
           technical details (only in development mode) that can be copied to clipboard.
  Flow:
    1. Receives error object from Nuxt.
    2. Determines error message based on status code (404, 500, or generic).
    3. Shows detailed error stack and URL only in development environment.
    4. Provides "Home" and "Reload" buttons for recovery.
-->
<template>
  <div class="error-container">
    <div class="error-card">
      <!-- Error icon (404 vs others) -->
      <div class="error-icon">
        <svg
          v-if="error.statusCode === 404"
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <h1 class="error-status">{{ error.statusCode || 500 }}</h1>
      <p class="error-message">{{ errorMessage }}</p>

      <!-- Technical details (only in development) -->
      <div v-if="isDev && fullError" class="error-details">
        <div class="details-header">
          <span>{{ ZDocsConfig.locale.error.detailsTitle }}</span>
          <button class="copy-btn" @click="copyErrorDetails">
            {{ ZDocsConfig.locale.error.copyDetails }}
          </button>
        </div>
        <pre class="error-stack">{{ formattedErrorDetails }}</pre>
      </div>

      <!-- Action buttons -->
      <div class="error-actions">
        <button class="action-btn primary" @click="goHome">
          🏠 {{ ZDocsConfig.locale.common.home }}
        </button>
        <button class="action-btn" @click="reloadPage">
          🔄 {{ ZDocsConfig.locale.common.reload }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { ZDocsConfig } from "~~/config";

const props = defineProps({ error: { type: Object, default: () => ({}) } });
const isDev = process.env.NODE_ENV === "development";

// User‑friendly error message based on HTTP status
const errorMessage = computed(() => {
  if (props.error.statusCode === 404) return ZDocsConfig.locale.error.pageNotFound;
  if (props.error.statusCode === 500)
    return ZDocsConfig.locale.error.internalServerError;
  return props.error.message || ZDocsConfig.locale.error.unknownError;
});

// Full error object (only available in development)
const fullError = computed(() => (isDev ? props.error : null));

// Formatted error details for copying
const formattedErrorDetails = computed(() => {
  if (!fullError.value) return "";
  const err = fullError.value;
  let details = `[${new Date().toLocaleString()}]\n`;
  details += `Status: ${err.statusCode || "unknown"}\n`;
  details += `Message: ${err.message || "No message"}\n`;
  if (err.url) details += `URL: ${err.url}\n`;
  if (err.stack) details += `Stack trace:\n${err.stack}\n`;
  return details;
});

// Copy error details to clipboard
async function copyErrorDetails() {
  try {
    await navigator.clipboard.writeText(formattedErrorDetails.value);
    alert(ZDocsConfig.locale.common.copied);
  } catch {
    alert(ZDocsConfig.locale.common.copyError);
  }
}

function goHome() {
  navigateTo("/");
}

function reloadPage() {
  window.location.reload();
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
.error-container {
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  font-family: system-ui, "Segoe UI", sans-serif;
}
.error-card {
  max-width: 700px;
  width: 100%;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.1);
  padding: 2rem 2rem 2.5rem;
  text-align: center;
  border: 1px solid #e2e8f0;
}
.error-icon {
  color: #ef4444;
  margin-bottom: 1rem;
}
.error-status {
  font-size: 4rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0.5rem 0;
}
.error-message {
  font-size: 1.25rem;
  color: #475569;
  margin-bottom: 2rem;
}
.error-details {
  background: #f1f5f9;
  border-radius: 0.75rem;
  padding: 1rem;
  text-align: left;
  margin: 1.5rem 0;
  border: 1px solid #e2e8f0;
}
.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  font-weight: 600;
  color: #1e293b;
  font-size: 0.9rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #cbd5e1;
}
.copy-btn {
  background: none;
  border: 1px solid #94a3b8;
  border-radius: 2rem;
  padding: 0.2rem 0.8rem;
  font-size: 0.8rem;
  cursor: pointer;
}
.error-stack {
  font-family: monospace;
  font-size: 0.75rem;
  background: #0f172a;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  white-space: pre-wrap;
  max-height: 300px;
}
.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1.5rem;
}
.action-btn {
  background: #f1f5f9;
  border: none;
  padding: 0.6rem 1.4rem;
  border-radius: 2rem;
  cursor: pointer;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.action-btn.primary {
  background: #3b82f6;
  color: white;
}
.action-btn.primary:hover {
  background: #2563eb;
}
@media (max-width: 640px) {
  .error-status {
    font-size: 3rem;
  }
}
</style>