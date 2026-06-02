# 📚 ZDocs – Modern Documentation System

[![Nuxt 4](https://img.shields.io/badge/Nuxt-4.2-green?logo=nuxt.js)](https://nuxt.com/)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-blue?logo=vue.js)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Made in Iran](https://img.shields.io/badge/Made_in-Iran-239120?logo=Iran&logoColor=white)](https://github.com/cheloyi/ZDocs)

> A powerful, developer‑friendly documentation engine built with Nuxt 3, Vue 3, Bootstrap 5, and Markdown.  
> Perfect for open‑source projects, internal knowledge bases, or product guides.  
> **This project was entirely written with the assistance of [DeepSeek](https://deepseek.com/) – the AI assistant that helped bring ZDocs to life.**

**Live demo:** [https://docs.zenit-tm.ir/docs/zdocs](https://docs.zenit-tm.ir/docs/zdocs)

## ✨ Features

- **📄 Markdown based** – Write docs in simple Markdown with extended syntax (tables, footnotes, task lists, highlighting).
- **🗂️ Smart sidebar** – Automatic menu from folder structure, recursive expand/collapse.
- **🔍 Table of Contents** – Nested TOC with scroll‑spy highlighting (desktop & mobile).
- **✏️ Built‑in editor** – WYSIWYG / Markdown editor to write and preview content (`/editor`).
- **🌍 Multi‑language ready** – The UI supports language switching out of the box. **By default, we provide full support for Persian (فارسی) and English** – you can easily add more languages in `config/locale.ts`.
- **↔️ RTL / LTR** – Works perfectly for both right‑to‑left (Persian, Arabic) and left‑to‑right languages.
- **📱 Responsive** – Bootstrap 5 layout, mobile slide‑out sidebar and TOC drawer.
- **⚡ Server API** – Two endpoints: `/api/menu` (nested navigation) and `/api/content` (streaming markdown).
- **🧩 Extensible** – Easy to customize styles, sorting rules, title extraction, and more.
- **🛠️ TypeScript** – Full type safety across the stack.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or 20+
- npm or yarn

### Installation

```bash
git clone https://github.com/cheloyi/ZDocs.git
cd ZDocs
npm install
```

### Development

```bash
npm run dev
```

Open `http://localhost:3000` – you should see the documentation root.

### Production Build

```bash
npm run build
npm run preview
```

## 📁 Project Structure (Simplified)

```
ZDocs/
├── server/
│   ├── docs/                 ← Your markdown files (see naming rules below)
│   └── api/                  ← Menu & content endpoints
├── app/
│   ├── components/           ← Sidebar, TOC, Markdown renderer, Editor
│   ├── pages/                ← Docs viewer, Editor, Error page
│   └── plugins/              ← Bootstrap, Toast UI Editor
├── config/                   ← Locale, project definitions
├── types/                    ← TypeScript interfaces
└── nuxt.config.ts
```

## 🌐 Language & Localization

ZDocs comes with **built‑in bilingual support** (Persian / English).  
You can switch the UI language by editing `config/locale.ts` – the file contains all UI strings.  
The layout direction (RTL for Persian, LTR for English) is automatically applied based on the `dir` setting in `config/index.ts`.

To add a new language, simply duplicate the locale object and translate the values.  
The system is fully prepared for internationalization.

## 📝 Writing Documentation

### File Naming Rules

All markdown files **must** be named with **only numbers** to define order:

```
1.md
2.md
3.md
```

Non‑numeric names will cause an API error.

### Title Extraction

The sidebar shows the **first meaningful line** of your markdown file (not the filename).  
For example, if `1.md` starts with `# Getting Started`, the sidebar will display **Getting Started**.

### Folder Structure (with ordering)

Use numbered prefixes to sort sections:

```
docs/my-project/
├── 1-getting-started/      ← first section
│   ├── 1.md
│   └── 2.md
├── 2-advanced/             ← second section
│   └── 1.md
└── 3-reference/
    └── 1.md
```

Top‑level directories are sorted **ascending** by path (configurable).

## 🧰 Editor Tool

Access the standalone editor at `/editor`.  
Features:

- New / Open / Save / Copy
- WYSIWYG & Markdown modes
- Character counter
- Base64 image embedding

See `app/pages/editor.client.vue` for integration examples.

## ⚙️ Configuration

All settings are in `config/`:

- **`index.ts`** – basic RTL/LTR, language, docs base directory, project list.
- **`locale.ts`** – UI texts (Persian by default).
- **`projects.ts`** – define project names and additional titles for directories.

Example `config/projects.ts`:

```ts
export const ZDocsProjects = [
  {
    path: '/myproject',
    sections: [
      { path: '/1-getting-started', title: 'Getting Started' },
      { path: '/2-advanced', title: 'Advanced Topics' }
    ]
  }
];
```

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/menu/[...slug]` | GET | Returns nested menu tree (sorted, with titles from markdown files) |
| `/api/content/[...slug].md` | GET | Streams raw markdown content of a file |

## 🧪 Development & Contribution

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/amazing`).
3. Make your changes.
4. Run linting and tests (if any).
5. Commit and push.
6. Open a Pull Request.

See `server/docs/.../development.md` (once you add it) for deeper details.

## ❤️ Made in Iran

This project was created and is maintained by developers from Iran.  
We are proud to contribute to the open‑source world from our beautiful country.

## 🤖 Built with DeepSeek

**ZDocs is the latest version (v1.0) of this documentation system, and it was written entirely with the help of [DeepSeek](https://deepseek.com/) – an AI assistant that generated code, docs, and solved technical challenges throughout the development process.**

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

## 🙏 Acknowledgements

- [Nuxt](https://nuxt.com/)
- [Vue.js](https://vuejs.org/)
- [Bootstrap 5](https://getbootstrap.com/)
- [Toast UI Editor](https://ui.toast.com/tui-editor)
- [markdown-it](https://github.com/markdown-it/markdown-it)
- [highlight.js](https://highlightjs.org/)
- [DeepSeek](https://deepseek.com/) – for being an incredible coding companion

---

**Made with ❤️ for documentarians everywhere.**
