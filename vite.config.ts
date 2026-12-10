import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Absolute origin used for canonical, Open Graph and sitemap URLs.
 * SITE_URL wins; otherwise Netlify's URL or Vercel's production domain is used, so deploys
 * on either host get correct absolute URLs with no extra configuration.
 */
function resolveSiteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw =
    process.env.SITE_URL || process.env.URL || (vercel ? `https://${vercel}` : '') || 'http://localhost:4173';
  return raw.replace(/\/+$/, '');
}

/** Injects the site origin into index.html and emits robots.txt + sitemap.xml at build time. */
function seo(): Plugin {
  const site = resolveSiteUrl();
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: 'sanket-seo',
    transformIndexHtml(html, ctx) {
      let out = html.split('__SITE_URL__').join(site);
      // Preload the two above-the-fold Latin subsets so the hero renders in its real
      // typefaces sooner (hashed names are only known once the bundle exists).
      if (ctx.bundle) {
        const preloads = Object.keys(ctx.bundle)
          .filter((f) => /(unbounded|inter)-latin-wght-normal-[\w-]+\.woff2$/.test(f))
          .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join('\n    ');
        out = out.replace('</title>', `</title>\n    ${preloads}`);
      }
      return out;
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          `  <url><loc>${site}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
          '</urlset>',
          '',
        ].join('\n'),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), seo()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // React and tiny shared utils get their own chunk; otherwise Rollup folds them into
          // whichever manual chunk depends on them first (e.g. charts) and the entry would
          // statically import that whole chunk.
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|clsx|tailwind-merge)[\\/]/.test(id)) {
            return 'react-vendor';
          }
          if (id.includes('three') || id.includes('@react-three')) return 'three-vendor';
          if (id.includes('recharts') || id.includes('d3-')) return 'charts-vendor';
          // GSAP is only used by the lazily-loaded pipeline; keep it out of the entry graph.
          if (/[\\/]node_modules[\\/]gsap[\\/]/.test(id)) return 'gsap-vendor';
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils') || id.includes('lenis')) {
            return 'motion-vendor';
          }
          if (id.includes('lucide-react')) return 'icons-vendor';
        },
      },
    },
  },
});
