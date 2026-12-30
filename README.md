# Ariser Discover

Discover the web, softly. An editorial-first search and Deep Reader web client powered by React, TypeScript, TanStack Router/Query, Zustand, Framer Motion, and GSAP.

Live Demo: [https://ariser-discover.web.app](https://ariser-discover.web.app)

## Features

### Multi-Mode Search
Powered by [Serper.dev](https://serper.dev) APIs with keyboard navigation (`/` to focus floating dock, same-tab navigation) and localized filters (`hl`, `gl`, `tbs`, batch queries):
- **All (Web)**: Highlights, Knowledge Graph quick facts, People Also Ask, Top Stories, Related Searches, and 1-click **Deep Read** triggers.
- **Images**: Responsive Bento gallery with ScrollTrigger depth parallax and GSAP Flip lightbox viewer.
- **Videos**: High-resolution thumbnail cascading with hover previews and inline viewer modal (`react-player`).
- **News & Shopping**: Edge-to-edge media cards with hover-hidden bottom overlays.
- **Maps & Places**: Local place cards with rating badges, hours, and Google/Apple Maps directions links.
- **Scholar**: 2-column academic paper grid with citation metrics and 1-click **Deep Read**.

### Deep Reader Scraper
Converts any pasted URL — or 1 click from Web/Scholar results — via Serper `/webpage` (`includeMarkdown: true`) into a distraction-free workspace:
- **Reader View**: Formatted GFM Markdown (`react-markdown` + `remark-gfm`) with synced sticky Table of Contents outline, key article takeaways, word count, read-time estimate, and Copy Markdown / Export JSON actions.
- **Facts & Schema**: Parsed Schema.org `jsonld` entities (`Article`, `Movie`, ratings, creators, reviews) alongside HTML/Open Graph metadata.
- **Links & Media**: Filterable internal/external link explorer with 1-click chain reading and extracted media thumbnails.

### Guided Onboarding & Dynamic Theme Engine
- **`/get-started` Tour**: Three-step GSAP walkthrough featuring an interactive search workspace blueprint, embedded walkthrough video, and live palette selector persisted in `localStorage`.
- **8 Adaptive Light & Dark Themes**: *Apricot*, *Marina*, *Bloom*, *Honey*, *Violet*, *Plum*, *Sage*, and *Rosewood*, switching cleanly with CSS RGB tokens and View Transitions across the top switcher and `/customize` studio.

## Tech Stack
- **Core**: Vite, React 18, TypeScript, Tailwind CSS
- **Routing & Data**: TanStack Router, TanStack Query, Zustand
- **Motion & Markdown**: GSAP (`Flip`, `ScrollTrigger`), Framer Motion, `react-markdown`, `remark-gfm`, `react-player`
- **PWA & SEO**: `vite-plugin-pwa`, dynamic titles, JSON-LD SearchAction, Open Graph metadata, and `sitemap.xml`

## Local Development

```bash
git clone https://github.com/RahulDew/ariser-discover.git
cd ariser-discover
npm install
```

Add your Serper API key to `.env`:

```env
VITE_SERPER_KEY=your_serper_api_key_here
```

Run tests, typecheck, dev server, or production build:

```bash
npm run dev        # Start local Vite dev server
npm run typecheck  # Verify TypeScript types
npm test           # Run Vitest unit & component tests
npm run build      # Generate code-split production build + PWA assets
```
