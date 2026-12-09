# SANKET — Predictive Supply Chain & Enterprise Analytics

> **From volatile demand to precise supply chain decisions — SANKET turns uncertainty into a competitive advantage.**

An Awwwards-grade marketing platform for **SANKET**, an operational-beta predictive analytics and multi-echelon supply chain SaaS spanning **Apparel & Fashion**, **Consumer Electronics**, **Pharmaceuticals**, **Agriculture**, and **Hardware**.

## Key Capabilities Showcased

- **Interactive 3D Multi-Echelon Network (`Three.js` / `React Three Fiber`)** — Lazy-loaded WebGL globe with Fibonacci node clouds, curved global supply lanes, and flowing telemetry signal particles (with graceful reduced-motion & fallback SVG rendering).
- **Live 5-Stage Ensemble Forecast Sandbox (`Recharts`)** — Interactive simulation letting demand planners adjust weekly demand, SKU history regimes (Mature, Seasonal, Zero-Shot Cold-Start), causal price elasticity deltas, and external WebSocket signal shocks to visualize calibrated **P10 / P50 / P90** confidence corridors, Safety Stock, and EOQ output.
- **Five Industry Verticals Explorer** — Accessible tab interface with distinct telemetry charts, including Pharma cold-chain `2°C–8°C` excursion boundaries & 21 CFR Part 11 audit trail verification.
- **5-Stage ML Pipeline Timeline (`GSAP ScrollTrigger`)** — Horizontal scroll-driven storytelling across PostgreSQL RLS ingestion, 768-dim zero-shot embeddings, Chronos + DeepAR + LightGBM ensemble, Double-ML causal inference, and RL replenishment.
- **Tactile Micro-Interactions & Accessibility** — Morphing desktop reticle cursor, magnetic ripple buttons, 3D tilt cards with radial specular sheen, optional Web Audio UI feedback (muted by default), Lenis smooth scroll, keyboard navigation, and full `prefers-reduced-motion` compliance.

## Tech Stack

- **Core:** React 18, TypeScript (strict mode), Vite 6
- **Styling:** Tailwind CSS 3 + custom CSS layers & self-hosted `@fontsource` fonts (`Syne`, `Space Grotesk`, `Inter`, `JetBrains Mono`)
- **3D / WebGL:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion:** Framer Motion, GSAP (`ScrollTrigger`), Lenis
- **Visualization:** Recharts (`ComposedChart`, `AreaChart`, `LineChart`, `BarChart`)
- **Deployment:** Pre-configured for Vercel (`vercel.json`) and Netlify (`netlify.toml`)

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check and build production bundle
npm run lint
npm run build

# 4. Preview production build locally
npm run preview
```

## Repository Structure

```text
├── public/               # Favicon SVG, Open Graph social preview, robots.txt
├── src/
│   ├── components/
│   │   ├── modals/       # Beta tenant provisioning & legal/21 CFR Part 11 modals
│   │   ├── sections/     # Hero, Problem/Solution, Bento, Sandbox, Verticals, Pipeline, Metrics, Testimonials, Pricing, Footer
│   │   ├── three/        # Lazy-loaded 3D SupplyChainGlobe3D & WebGLErrorBoundary
│   │   └── ui/           # CustomCursor, Navbar, MagneticButton, TiltCard, AnimatedCounter
│   ├── data/             # Vertical configurations, pipeline stages, pricing, forecast simulation engine
│   ├── hooks/            # useReducedMotion, useSoundEngine
│   ├── App.tsx           # Root application & Lenis/GSAP scroll sync
│   └── index.css         # Font imports, glassmorphism, noise overlay, reduced-motion rules
├── index.html            # SEO meta tags, Open Graph & JSON-LD structured data
├── netlify.toml          # Netlify static build config
└── vercel.json           # Vercel static build config
```

## License

Built for the SANKET operational beta marketing launch.
