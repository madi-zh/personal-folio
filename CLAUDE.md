# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Madi Zhanbyrtayev's portfolio site, live at https://madi.zhanbyrtayev.dev. It is a static Astro 5 site with Tailwind CSS 4 and two React 18 islands: the assistant panel in the hero and the AI chat widget. The chat backend is a separate repo, `madi-zh/portfolio-assistant`, usually checked out next to this one as `../portfolio-assistant`.

## Commands

```bash
npm install
npm run dev        # dev server on :4321
npm run build      # production build to dist/
npm run preview    # serve the production build
```

There are no tests or linter. Use `npm run build` to check a change.

## Architecture

- `src/pages/index.astro` - the main page: Hero, About (includes TechStack), Projects, Experience, Leadership, Practice ("How I Work with AI"), Education ("Certifications & Education"), Contact
- `src/pages/projects/[slug].astro` - one page per project
- `src/content/projects/*.md` - project content; the frontmatter schema is in `src/content/config.ts`
- `src/layouts/Layout.astro` - page shell: SEO, analytics, theme script, chat widget
- `src/components/AssistantTrace.tsx` - hero panel showing the assistant search, rerank and answer. Sample questions replay recorded runs from `src/data/assistant-runs.json`; typed questions call the backend
- `src/components/chat/` - React chat widget
- `src/lib/chatApi.ts` - SSE streaming client and suggestions (cached in localStorage for 1 hour)
- `src/lib/chatStorage.ts` - chat history in IndexedDB
- `src/lib/analytics.ts` - custom event helpers
- `src/styles/global.css` - theme colors as CSS variables, mapped to Tailwind tokens

To add a project, add a markdown file to `src/content/projects/`. Its page is generated from the file.

## Things to know

- **Theming**: dark is the default and light is a `light` class on `<html>`. Use the tokens (`bg-background`, `text-text-primary`, `text-accent`) instead of fixed colors. An inline script in `Layout.astro` sets the class early to avoid a flash.
- **The chat depends on the backend's SSE format**: `data: {"token": "..."}` chunks, then `data: [DONE]`. Sending `trace: true` also returns a `{"trace": ...}` event, typed as `RetrievalTrace` in `src/types/chat.ts`, which the hero panel uses. The backend also rejects origins missing from its `ALLOWED_ORIGINS`.
- **Client work is described by field** (media, government, logistics, insurance). Never put client names in content, file names, URLs or commit messages.
- **Section headings are numbered by hand** (`01.`, `02.`), so renumber them when adding or moving a section.
- **The assistant's accuracy figure** appears in `Hero.astro` and `src/content/projects/portfolio-assistant.md`. Update both after a new evaluation run.
- **Resume facts live in two places**: this site's components and content, and `data/knowledge.md` in the backend. Update both, then re-index the backend.

## Environment variables

- `PUBLIC_CHAT_API_URL` - chat backend URL, defaults to `http://localhost:8000`
- `PUBLIC_GA_MEASUREMENT_ID` - Google Analytics 4 id; analytics is off when unset and in dev

Both are read at build time, so changing them needs a rebuild.

## Deployment

- **Vercel** serves the live site. `https://zhanbyrtayev.dev` redirects to `https://madi.zhanbyrtayev.dev`.
- **GitHub Pages** also deploys on every push to `main` through `.github/workflows/deploy.yml`. No `base` path is set in `astro.config.mjs`, because it breaks styling on Vercel.

## Conventions

Write commit messages as a single line without bullet points.
