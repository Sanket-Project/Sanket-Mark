import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDownRight, Play, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';
import { SIGNAL_TICKER_ITEMS } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const SupplyChainGlobe3D = lazy(() => import('@/components/three/SupplyChainGlobe3D'));

interface HeroSectionProps {
  onSoundCue: () => void;
  onOpenBetaModal: (planId?: 'growth' | 'scale' | 'enterprise') => void;
}

function GlobeFallbackVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      <div className="relative h-72 w-72 sm:h-96 sm:w-96">
        <div className="absolute inset-0 rounded-full border border-electric/25 bg-gradient-radial from-electric/20 via-teal/5 to-transparent" />
        <div className="absolute inset-6 rounded-full border border-dashed border-teal/35" />
        <div className="absolute inset-14 rounded-full border border-electric-bright/25" />
        <svg viewBox="0 0 240 240" className="h-full w-full" fill="none">
          <circle cx="120" cy="120" r="96" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="1" />
          <ellipse cx="120" cy="120" rx="96" ry="38" stroke="#14B8A6" strokeOpacity="0.32" strokeWidth="1" />
          <ellipse cx="120" cy="120" rx="44" ry="96" stroke="#60A5FA" strokeOpacity="0.25" strokeWidth="1" />
          <circle cx="62" cy="96" r="4" fill="#3B82F6" />
          <circle cx="152" cy="74" r="4.5" fill="#2DD4BF" />
          <circle cx="174" cy="144" r="4" fill="#F59E0B" />
          <path
            d="M62 96 Q112 52 152 74 T174 144"
            stroke="#2DD4BF"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>
      </div>
    </div>
  );
}

export function HeroSection({ onSoundCue, onOpenBetaModal }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const [mountWebGL, setMountWebGL] = useState(false);

  // Defer WebGL mount until after initial paint so first contentful paint stays instantaneous
  useEffect(() => {
    if (prefersReduced) return;
    const id = window.requestAnimationFrame(() => {
      setMountWebGL(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [prefersReduced]);

  const scrollToSection = (id: string) => {
    onSoundCue();
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-28 pb-6"
    >
      {/* Ambient Radial Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[620px] w-[920px] -translate-x-1/2 rounded-full bg-gradient-radial from-electric/15 via-teal/8 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-1/3 h-[420px] w-[420px] rounded-full bg-gradient-radial from-amber/10 via-transparent to-transparent blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Story & Typography Column */}
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-slate-700/70 bg-obsidian/85 px-3.5 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-teal-bright" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-300">
              Multi-Industry Predictive Supply Chain SaaS • Operational Beta
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-6xl xl:text-7xl">
            <span className="glitch-hover block">Predict.</span>
            <span className="glitch-hover block text-gradient-sanket">Optimize.</span>
            <span className="glitch-hover block">Deliver.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            From volatile demand to precise supply chain decisions —{' '}
            <strong className="font-semibold text-white">SANKET</strong> turns uncertainty into a
            competitive advantage across Apparel, Electronics, Pharmaceuticals, Agriculture, and Hardware.
          </p>

          <p className="mt-3 max-w-xl font-mono text-xs leading-relaxed text-slate-400 sm:text-sm">
            5-Stage Ensembled ML (Chronos • DeepAR • LightGBM) · Zero-Shot Embeddings · Causal Price
            Elasticity · RL Multi-Echelon Replenishment · 21 CFR Part 11 GxP
          </p>

          {/* Magnetic CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton
              type="button"
              variant="primary"
              cursorTag="RUN SIM"
              onSoundCue={onSoundCue}
              onClick={() => scrollToSection('sandbox')}
            >
              <Play className="h-4 w-4 fill-current" />
              Try Live Forecast Sandbox
            </MagneticButton>

            <MagneticButton
              type="button"
              variant="secondary"
              cursorTag="PIPELINE"
              onSoundCue={onSoundCue}
              onClick={() => scrollToSection('pipeline')}
            >
              Explore 5-Stage Pipeline
              <ArrowDownRight className="h-4 w-4 text-teal-bright" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => {
                onSoundCue();
                onOpenBetaModal('enterprise');
              }}
              className="inline-flex items-center gap-1.5 px-2 py-2 font-mono text-xs text-slate-400 underline-offset-4 transition-colors hover:text-teal-bright hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-teal" />
              GxP &amp; RLS Architecture Review
            </button>
          </div>

          {/* Quick Proof Strip */}
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
            <div>
              <p className="font-heading text-2xl font-bold text-white tabular-nums sm:text-3xl">
                5-Stage
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Conformal ML Ensemble</p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-teal-bright tabular-nums sm:text-3xl">
                768-dim
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Zero-Shot SKU Vectors</p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-amber-bright tabular-nums sm:text-3xl">
                31+
              </p>
              <p className="mt-0.5 text-xs text-slate-400">PostgreSQL RLS Tables</p>
            </div>
          </div>
        </div>

        {/* Right 3D Supply Chain Network Column */}
        <div className="relative h-[380px] sm:h-[460px] lg:col-span-5 lg:h-[540px]">
          <div
            data-cursor="3D MESH"
            className="relative h-full w-full overflow-hidden rounded-3xl border border-slate-800/70 bg-obsidian/45"
          >
            <WebGLErrorBoundary fallback={<GlobeFallbackVisual />}>
              {mountWebGL && !prefersReduced ? (
                <Suspense fallback={<GlobeFallbackVisual />}>
                  <SupplyChainGlobe3D />
                </Suspense>
              ) : (
                <GlobeFallbackVisual />
              )}
            </WebGLErrorBoundary>

            {/* Floating Live Telemetry Card */}
            <div className="glass-panel absolute bottom-4 left-4 right-4 rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-electric-bright" />
                  <span className="font-mono text-[11px] font-medium text-slate-200">
                    MULTI-ECHELON INFERENCE GRAPH
                  </span>
                </div>
                <span className="rounded-md bg-teal/15 px-2 py-0.5 font-mono text-[10px] text-teal-bright">
                  P90 CALIBRATED
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-void/70 px-2.5 py-1.5">
                  <span className="block text-[10px] text-slate-500">CHRONOS</span>
                  <span className="text-slate-100">w=0.36</span>
                </div>
                <div className="rounded-lg bg-void/70 px-2.5 py-1.5">
                  <span className="block text-[10px] text-slate-500">DEEPAR</span>
                  <span className="text-teal-bright">w=0.34</span>
                </div>
                <div className="rounded-lg bg-void/70 px-2.5 py-1.5">
                  <span className="block text-[10px] text-slate-500">LIGHTGBM</span>
                  <span className="text-amber-bright">w=0.30</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Live External Signals Ticker */}
      <div className="relative z-10 mt-6 border-y border-slate-800/80 bg-obsidian/70 py-3 backdrop-blur-md">
        <div className="flex overflow-hidden">
          <div className="animate-marquee-scroll flex shrink-0 items-center gap-8 pr-8">
            {[...SIGNAL_TICKER_ITEMS, ...SIGNAL_TICKER_ITEMS].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex items-center gap-3 whitespace-nowrap">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    item.severity === 'teal' && 'bg-teal-bright',
                    item.severity === 'blue' && 'bg-electric-bright',
                    item.severity === 'amber' && 'bg-amber-bright'
                  )}
                />
                <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400">
                  {item.source}
                </span>
                <span className="text-xs text-slate-200">{item.metric}</span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.5 font-mono text-[11px]',
                    item.severity === 'teal' && 'bg-teal/15 text-teal-bright',
                    item.severity === 'blue' && 'bg-electric/15 text-electric-bright',
                    item.severity === 'amber' && 'bg-amber/15 text-amber-bright'
                  )}
                >
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
