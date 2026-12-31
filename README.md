# Personal Portfolio

A modern, responsive portfolio website built with Astro, featuring an AI-powered chat assistant. Live at [madi.zhanbyrtayev.dev](https://madi.zhanbyrtayev.dev).

## Tech Stack

- **Framework:** Astro 5
- **UI Components:** React 18
- **Styling:** Tailwind CSS 4
- **Chat:** Server-Sent Events (SSE) streaming with markdown support

## Features

- Responsive design with dark/light theme toggle
- Homepage panel that shows the assistant searching, reranking and answering
- AI chat assistant with real-time streaming responses
- Markdown rendering in chat messages
- Chat history persistence using IndexedDB
- Project pages generated from markdown content
- SEO metadata, sitemap and optional Google Analytics (GA4)
- Hosted on Vercel, with a GitHub Pages build on every push to `main`

## Project Structure

```
src/
├── components/
│   ├── chat/           # Chat widget components
│   │   ├── ChatWidget.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── ChatInput.tsx
│   │   └── SuggestedQuestions.tsx
│   ├── AssistantTrace.tsx  # Assistant panel in the hero
│   ├── Hero.astro
│   ├── About.astro
│   ├── Projects.astro
│   ├── Experience.astro
│   ├── Leadership.astro
│   ├── Practice.astro
│   ├── Education.astro
│   ├── Contact.astro
│   └── ...
├── content/
│   ├── config.ts       # Project frontmatter schema
│   └── projects/       # One markdown file per project
├── data/
│   └── assistant-runs.json # Recorded runs replayed in the hero
├── layouts/
│   └── Layout.astro
├── lib/
│   ├── analytics.ts    # Custom event helpers
│   ├── chatApi.ts      # SSE streaming API client
│   └── chatStorage.ts  # IndexedDB persistence
├── styles/
│   └── global.css
└── pages/
    ├── index.astro
    └── projects/[slug].astro
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file for local development:

```
PUBLIC_CHAT_API_URL=http://localhost:8000
PUBLIC_GA_MEASUREMENT_ID=  # optional, production builds only
```

## Related

- Portfolio Assistant - Backend API for the chat assistant (separate private repository)
