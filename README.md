# 📚 ZDocs – Modern Documentation System

[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-green?logo=nuxt.js)](https://nuxt.com/)
[![Vue 3](https://img.shields.io/badge/Vue-3-blue?logo=vue.js)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Made in Iran](https://img.shields.io/badge/Made_in-Iran-239120?logo=Iran&logoColor=white)](https://github.com/cheloei/ZDocs)

> A lightweight, developer-friendly documentation platform built with Nuxt 4, Vue 3, TypeScript, Bootstrap 5, and Markdown.  
> Perfect for open-source projects, internal knowledge bases, or product guides — deployable as a **fully static site** or a **hybrid SSR/CSR server**.

**Live demo:** [https://docs.zenit-tm.ir/docs/zdocs](https://docs.zenit-tm.ir/docs/zdocs)

## ✨ Features

- **📄 Markdown Based** – Write docs in Markdown with extended syntax (tables, footnotes, task lists, attributes, and syntax highlighting).
- **⚡ Zero Runtime API (`zdocs-sync`)** – Build-time Nuxt module copies Markdown files and generates static menu JSONs into `public/_zdocs`.
- **📦 Static & Hybrid SSR/CSR** – Deploy statically (`npm run generate`) on GitHub Pages / Netlify / Nginx, or run a Node.js server (`npm run build`).
- **🔒 Public (SSR) & Private (CSR) Projects** – Public projects (`private: false`) are SSR/prerendered with full SEO (`useSeoMeta`) and listed on the home page; private projects (`private: true`) run as CSR-only and stay hidden from the home page.
- **🌊 Client-Side Streaming** – Streams `.md` files progressively in the browser using `ReadableStream` & `TextDecoder` with `AbortController` support.
- **🌍 Per-Project Language, Locale & Direction** – Set global defaults in `config/index.ts` and optionally override `lang`, `dir` (`rtl` / `ltr`), and `locale` per project. Built-in support for **English** and **Persian (فارسی)**.
- **🗂️ Fixed 3-Column Minimal Layout** – Unified RTL/LTR layout with fixed sidebar, skeleton content loader, scroll-spy Table of Contents (TOC), and touch-friendly mobile drawers.
- **✏️ Built-in Editor** – Standalone WYSIWYG / Markdown editor at `/editor`.
- **🚀 GitHub Pages CI/CD** – Ready-to-use `.github/workflows/build.yml` for automatic static deployment on every push.
- **🛠️ TypeScript** – Full type safety across config, modules, and components.

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm, pnpm, or yarn

### Installation

```bash
git clone https://github.com/cheloei/ZDocs.git
cd ZDocs
npm install
```

### Development

```bash
npm run dev
```

Open `http://localhost:3000` to view the home page (public projects) or go directly to `/docs/zdocs`.

### Production Build

**Static Site Generation (GitHub Pages, Netlify, shared hosting):**
```bash
npm run generate
```
Output is generated in `.output/public`.

**Hybrid SSR / CSR Server (Node.js):**
```bash
npm run build
npm run preview
```

## 📁 Project Structure (Simplified)

```
ZDocs/
├── .github/workflows/
│   └── build.yml             ← Auto-deploy to GitHub Pages
├── server/
│   └── docs/                 ← Your source Markdown files
├── modules/
│   └── zdocs-sync.ts         ← Build-time sync, menu builder & routeRules
├── public/
│   └── _zdocs/               ← Auto-generated static menus & content (gitignored)
├── app/
│   ├── components/           ← Sidebar, TOC, MarkdownRenderer, Editor, Footer
│   ├── composables/          ← useDocsStream (client-side streaming)
│   ├── pages/                ← Home, Docs viewer, Editor
│   └── plugins/              ← Bootstrap, Toast UI Editor
├── config/                   ← Global defaults, locales & project configs
├── types/                    ← TypeScript interfaces
└── nuxt.config.ts
```

## ⚙️ Configuration

All settings live in `config/`:

- **`config/index.ts`** – Global defaults (`dir`, `lang`, `private`, `locale`, `docsBaseDir`).
- **`config/locale.ts` & `config/locale.fa.ts`** – English (`ZDocsLocalesEn`) and Persian (`ZDocsLocalesFa`) UI strings.
- **`config/projects.ts`** – Project definitions with optional per-project overrides.

Example `config/projects.ts`:

```ts
import type { ZDocsProjectsConfig } from "../types/config";
import { ZDocsLocalesEn } from "./locale";
import { ZDocsLocalesFa } from "./locale.fa";

export const ZDocsProjects: ZDocsProjectsConfig[] = [
  {
    path: "/zdocs",
    title: "ZDocs",
    description: "Open-source documentation platform",
    dir: "ltr",
    lang: "en",
    locale: ZDocsLocalesEn,
    private: false, // Public: SSR + SEO + shown on home page
    sections: [
      { path: "/1-getting-started", title: "1-getting started" },
      { path: "/2-writing", title: "2-writing" },
    ],
  },
  {
    path: "/internal-docs",
    title: "Internal Docs",
    dir: "rtl",
    lang: "fa",
    locale: ZDocsLocalesFa,
    private: true,  // Private: CSR only + hidden from home page
    sections: [
      { path: "/phase-1", title: "فاز ۱" },
    ],
  },
];
```

## 📝 Writing Documentation

### File Naming Rules

All Markdown files **must** be named with **numbers only** to define their order:

```
1.md
2.md
3.md
```

Non-numeric filenames will cause a build-time error in `zdocs-sync`.

### Title Extraction

Sidebar titles and page `<title>` tags are automatically extracted from the **first non-empty line** of each Markdown file (with `#` and basic formatting symbols stripped).

### Folder Structure

Use numbered prefixes to sort sections ascending by path:

```
server/docs/my-project/
├── 1-getting-started/
│   ├── 1.md
│   └── 2.md
├── 2-advanced/
│   └── 1.md
└── 3-reference/
    └── 1.md
```

## 🧰 Editor Tool

Access the standalone Markdown editor at `/editor`:
- New / Open / Save (`.md`) / Copy Markdown
- WYSIWYG & Markdown modes
- Character counter
- Base64 image embedding

## 🚀 GitHub Pages Deployment (CI/CD)

ZDocs ships with `.github/workflows/build.yml` to automatically build and deploy to GitHub Pages on every push to `main`:

1. Go to your repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually from the **Actions** tab).

The workflow automatically sets `NITRO_PRESET=github_pages` and `NUXT_APP_BASE_URL` so both custom domains and repository subpaths work out of the box.

## 🧪 Development & Contribution

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/amazing`).
3. Make your changes and test with `npm run dev` and `npm run generate`.
4. Commit and push.
5. Open a Pull Request.

## ❤️ Made in Iran

This project was created and is maintained by developers from Iran.  
We are proud to contribute to the open-source world from our beautiful country.

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

## 🙏 Acknowledgements

- [Nuxt](https://nuxt.com/)
- [Vue.js](https://vuejs.org/)
- [Bootstrap 5](https://getbootstrap.com/)
- [Toast UI Editor](https://ui.toast.com/tui-editor)
- [markdown-it](https://github.com/markdown-it/markdown-it)
- [highlight.js](https://highlightjs.org/)

---

**Made with ❤️ for documentarians everywhere.**