import type { Config } from 'tailwindcss';

/**
 * SANKET design tokens.
 *
 * Surfaces run void → obsidian → surface. Accents are the three brand signals
 * (electric blue, teal, amber). Each industry vertical gets its own accent so the
 * Verticals showcase reads as five distinct worlds; the `chart` palette holds the
 * colour-blind-validated steps used for data marks (OKLCH L 0.48–0.70 on #070B12).
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: '#04060A',
        obsidian: '#0A0F18',
        surface: '#0E1522',
        electric: {
          DEFAULT: '#3B82F6',
          bright: '#60A5FA',
          deep: '#1D4ED8',
        },
        teal: {
          DEFAULT: '#14B8A6',
          bright: '#2DD4BF',
          deep: '#0F766E',
        },
        amber: {
          DEFAULT: '#F59E0B',
          bright: '#FBBF24',
          deep: '#B45309',
        },
        vertical: {
          apparel: '#C084FC',
          electronics: '#60A5FA',
          pharma: '#2DD4BF',
          agriculture: '#A3E635',
          hardware: '#FBBF24',
        },
        chart: {
          forecast: '#11A898',
          baseline: '#D97706',
          actual: '#E2E8F0',
          neutral: '#64748B',
          grid: 'rgba(148,163,184,0.10)',
        },
      },
      fontFamily: {
        display: ['"Unbounded Variable"', '"Unbounded Fallback"', 'system-ui', 'sans-serif'],
        heading: ['"Space Grotesk Variable"', '"Inter Fallback"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', '"Inter Fallback"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"JetBrains Mono Fallback"', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'sanket-glow':
          'linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(20,184,166,0.14) 50%, rgba(245,158,11,0.12) 100%)',
        'sanket-line': 'linear-gradient(90deg, #3B82F6 0%, #2DD4BF 50%, #FBBF24 100%)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-quart': 'cubic-bezier(0.76, 0, 0.24, 1)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.92)', opacity: '0.8' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
        'marquee-scroll': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'aurora-drift': {
          '0%, 100%': { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
          '33%': { transform: 'translate3d(4%, -3%, 0) rotate(8deg) scale(1.06)' },
          '66%': { transform: 'translate3d(-3%, 4%, 0) rotate(-6deg) scale(0.96)' },
        },
        'scan-line': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'blink-caret': {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'marquee-scroll': 'marquee-scroll 38s linear infinite',
        'marquee-reverse': 'marquee-reverse 44s linear infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'aurora-drift': 'aurora-drift 22s ease-in-out infinite',
        'scan-line': 'scan-line 1.1s cubic-bezier(0.76, 0, 0.24, 1)',
        'radar-sweep': 'radar-sweep 4.5s linear infinite',
        'blink-caret': 'blink-caret 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
