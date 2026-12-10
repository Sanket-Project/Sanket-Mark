# SANKET — Predictive Supply Chain Intelligence

> **Predict. Optimize. Deliver.** From volatile demand to precise supply chain decisions.

The marketing site for **SANKET**, an operational-beta predictive analytics and multi-echelon supply chain SaaS for **Apparel & Fashion**, **Consumer Electronics**, **Pharmaceuticals**, **Agriculture** and **Hardware**.

> **Stack note:** this repository is a **Vite 6 + React 18 + TypeScript** single-page app, not a Shopify Hydrogen storefront. The upgrade kept the existing Vite, TypeScript and deployment setup and refactored and extended it in place.

---

## What the site does

| Section | Highlights |
| --- | --- |
| **Preloader** | Signal-ingestion counter that mirrors a static boot frame shipped in `index.html` (instant first paint); skipped on repeat visits within a session and under reduced motion. |
| **Hero** | Kinetic, variable-weight display type ("Predict. Optimize. Deliver.") whose glyphs thin out around the cursor; WebGL supply-chain globe (instanced nodes, curved lanes, flowing particles) that mounts on first interaction, with an SVG fallback. |
| **Problem / Solution** | Split screen: a "chaos" canvas of noisy demand resolving into a calibrated forecast. |
| **Features bento** | Row-level security, 5-stage ML, Chronos zero-shot, GxP / 21 CFR Part 11, signal ingestion, optimization suite: 3D-tilt cards with animated SVG visuals. |
| **Forecast Lab** | "Try a forecast" widget: pick a vertical, demand regime, price change and external signal shock to see the **P10 / P50 / P90** band, safety stock and EOQ. Results are labelled *simulated*; legend, tooltip and table view included. |
| **Verticals** | Five industries, each with its own colour identity, KPIs and chart (e.g. pharma 2–8 °C cold-chain excursions). |
| **How it works** | Pinned horizontal-scroll walk through the 5-stage pipeline (GSAP ScrollTrigger) with a WebGL inventory helix; it becomes a swipeable carousel on touch and under reduced motion. |
| **Metrics** | 31+ RLS tables, 7 external signal connectors, 99.9 % operational uptime and more, with animated counters. |
| **Testimonials** | Accessible carousel. **Names and companies are illustrative placeholders** and are labelled as such on the page. |
| **Pricing** | Growth / Scale / Enterprise, monthly or annual, USD or INR (GST shown). Opens a **simulated** checkout: plan summary → workspace form → Razorpay mandate *preview* → confirmation. Nothing is charged or sent. |
| **Footer** | Closing CTA, newsletter form (demo only), GitHub link, legal and compliance documents in an accessible modal. |

Interaction layer: morphing custom cursor (fine pointers only), magnetic buttons with ripple, tilt cards, animated counters, section reveals, scroll-progress rail, Lenis smooth scrolling, and optional synthesized UI sounds (Web Audio, **muted by default**).

## Tech stack

- **Core:** React 18, TypeScript (strict), Vite 6
- **Styling:** Tailwind CSS 3 with a custom design layer (glass surfaces, noise, aurora gradients, layered shadows)
- **Type:** self-hosted variable fonts: Unbounded (display), Space Grotesk (headings), Inter (body), JetBrains Mono (data), with metric-matched fallbacks to avoid layout shift
- **Motion:** Framer Motion, GSAP ScrollTrigger (pipeline only, lazy-loaded), Lenis
- **3D:** three.js + `@react-three/fiber` (low-poly, instanced, lazy-loaded, WebGL error boundary)
- **Charts:** Recharts

### Dependency changes in this upgrade

| Added | Removed |
| --- | --- |
| `@fontsource-variable/unbounded` | `@fontsource/syne` |
| `@fontsource-variable/inter` | `@fontsource/inter` (static) |
| `@fontsource-variable/space-grotesk` | `@fontsource/space-grotesk` (static) |
| | `@react-three/drei` (unused after the 3D rewrite) |

No other runtime dependencies were added.

## Running it

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint       # type-check (tsc --noEmit)
npm run build      # type-check + production bundle in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

### Canonical URL / SEO

Canonical, Open Graph, Twitter and JSON-LD URLs, `robots.txt` and `sitemap.xml` are generated at build time from the site URL, resolved in this order:

1. `SITE_URL` environment variable (e.g. `SITE_URL=https://sanket.example.com npm run build`)
2. Netlify's `URL`
3. Vercel's `VERCEL_PROJECT_PRODUCTION_URL`
4. `http://localhost:4173` (local builds)

Set `SITE_URL` in your hosting provider's environment settings for production.

## Performance

- **Code splitting:** only the hero and the problem/solution section ship in the entry bundle. Every other section is its own chunk and mounts as the visitor approaches it (`LazySection`); the dialogs load on first open. Three.js, Recharts and GSAP are never on the critical path.
- **Initial payload** (gzip): ≈131 kB JS (app 27 kB, React 53 kB, Framer Motion + Lenis 48 kB, icons 3 kB) and ≈28 kB CSS.
- **3D:** the globe mounts after the intro and the visitor's first interaction (8 s fallback), only on capable devices; the helix mounts with its section.
- **Rendering:** compositor-only animations, CSS transitions for the headline glyphs, no full-screen blend modes or large blur filters, `backdrop-filter` only on floating layers.
- **Layout stability:** static boot frame in `index.html`, preloaded latin fonts, size-adjusted fallback `@font-face`s, `scrollbar-gutter: stable`; measured CLS ≈ 0.00–0.01.
- **Caching:** hashed assets are served `immutable` (see `netlify.toml` / `vercel.json`).

### Lighthouse (local, Lighthouse 12, `vite preview`)

| | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Mobile (simulated Moto G, 4× CPU) | 57 – 79 | 100 | 100 | 100 |
| Desktop | 69 – 94 | 100 | 100 | 100 |

The ranges come from repeated runs on the same build on a development laptop, where Total Blocking Time varied by several hundred milliseconds between runs. Mobile LCP is ≈3.3 s and FCP 1.4–2.8 s. The remaining cost is mainly the first layout with four variable web fonts and the framer-motion / React start-up work. Measure again on the deployed site (e.g. PageSpeed Insights) for production figures.

## Accessibility

- WCAG 2.1 AA colour contrast; visible focus rings; skip link; landmarks and labelled navigation.
- Keyboard: every control is reachable. Dialogs and the mobile menu trap focus, close on Escape and return focus to their trigger. In-page links move focus to their destination.
- `prefers-reduced-motion`: native scrolling (no Lenis), static headline, no pinning (the pipeline becomes a carousel), no parallax or auto-play, and the preloader is skipped.
- Charts have text alternatives (legends, tooltips, table views) and say when their data is simulated.
- Sounds are off by default and the toggle exposes `aria-pressed`.

## SEO

Title and description, canonical, Open Graph (1200×630 `og-image.png`), Twitter `summary_large_image`, web manifest and icons, `noscript` summary, generated `robots.txt` and `sitemap.xml`, `llms.txt`, and JSON-LD (`Organization`, `WebSite`, `SoftwareApplication` with offers).

## Project structure

```text
├── public/                  # favicon, PNG icons, og-image.png, site.webmanifest, llms.txt
├── src/
│   ├── components/
│   │   ├── modals/          # Simulated checkout (BetaAccessModal) and legal documents
│   │   ├── sections/        # Hero … Footer, one file per section
│   │   ├── three/           # SupplyChainGlobe3D, InventoryHelix3D, WebGLErrorBoundary
│   │   ├── ui/              # Navbar, Preloader, Cursor, MagneticButton, TiltCard, KineticText,
│   │   │                    # LazySection, Modal, Reveal, ScrollProgress, SectionHeader …
│   │   └── visuals/         # Bento SVG visuals, signature forecast chart, chaos canvas
│   ├── data/sanketData.ts   # Copy, verticals, pipeline, pricing and the forecast simulation
│   ├── hooks/               # reduced motion, device tier / first interaction, section spy, sound
│   ├── providers/           # SmoothScrollProvider (Lenis, scroll lock, anchor routing)
│   ├── utils/               # cn(), shared motion variants
│   ├── App.tsx              # Page composition, code splitting, dialog state
│   └── index.css            # Design tokens, fonts, surfaces, reduced-motion rules
├── index.html               # Meta tags, JSON-LD, static boot frame
├── vite.config.ts           # Chunking, SEO plugin (site URL, font preloads, robots, sitemap)
├── netlify.toml / vercel.json
```

## Deployment

Static output in `dist/`. Netlify and Vercel are pre-configured (`npm run build` → `dist`, immutable caching for `/assets/*`). Set `SITE_URL` for correct canonical and social URLs.

## Licence

Built for the SANKET operational beta launch.
