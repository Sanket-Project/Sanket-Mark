import type { Config } from 'tailwindcss';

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
      },
      fontFamily: {
        display: ['"Syne"', '"Space Grotesk"', 'sans-serif'],
        heading: ['"Space Grotesk"', '"Inter"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'sanket-glow':
          'linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(20,184,166,0.14) 50%, rgba(245,158,11,0.12) 100%)',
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
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'marquee-scroll': 'marquee-scroll 38s linear infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
