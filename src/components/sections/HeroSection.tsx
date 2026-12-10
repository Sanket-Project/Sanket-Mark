import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Play } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { ProximityText } from '@/components/ui/KineticText';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';
import { SIGNAL_TICKER_ITEMS } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useDeviceTier, useFirstInteraction, useIdleReady } from '@/hooks/useDeviceTier';
import { useSmoothScroll } from '@/providers/SmoothScrollProvider';
import { cn } from '@/utils/cn';

const SupplyChainGlobe3D = lazy(() => import('@/components/three/SupplyChainGlobe3D'));

const EASE = [0.16, 1, 0.3, 1] as const;
const HEADLINE_GRADIENT = 'linear-gradient(100deg, #0F6B5F 0%, #0F6B5F 100%)';

interface HeroSectionProps {
  introDone: boolean;
  onSoundCue: () => void;
  onOpenBetaModal: (planId?: 'growth' | 'scale' | 'enterprise') => void;
}

/** Static, CSS-animated stand-in for the globe (reduced motion, low-end devices, no WebGL). */
function GlobeFallbackVisual() {
  return (
    <div aria-hidden="true" className="relative flex h-full w-full items-center justify-center">
      <div className="relative aspect-square w-[min(78vw,520px)]">
        <div className="absolute inset-0 rounded-full bg-gradient-radial from-accent/25 via-accent/10 to-transparent" />
        <div className="absolute inset-[6%] rounded-full border border-accent/25" />
        <div className="absolute inset-[16%] rounded-full border border-dashed border-accent/30" />
        <svg viewBox="0 0 240 240" className="relative h-full w-full" fill="none">
          <circle cx="120" cy="120" r="100" stroke="#0F6B5F" strokeOpacity="0.3" />
          <ellipse cx="120" cy="120" rx="100" ry="40" stroke="#0F6B5F" strokeOpacity="0.35" />
          <ellipse cx="120" cy="120" rx="46" ry="100" stroke="#0F6B5F" strokeOpacity="0.28" />
          <path d="M58 98 Q112 44 156 74 T178 146" stroke="#0F6B5F" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M70 160 Q120 190 176 140" stroke="#15181D" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 5" />
          <circle cx="58" cy="98" r="4" fill="#0F6B5F" />
          <circle cx="156" cy="74" r="4.5" fill="#0F6B5F" />
          <circle cx="178" cy="146" r="4" fill="#15181D" />
          <circle cx="70" cy="160" r="3.5" fill="#15181D" />
        </svg>
      </div>
    </div>
  );
}

export function HeroSection({ introDone, onSoundCue, onOpenBetaModal }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const tier = useDeviceTier();
  const idle = useIdleReady(2200);
  const engaged = useFirstInteraction();
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [inView, setInView] = useState(true);

  // Scroll-linked choreography: copy drifts up & fades, the globe dollies in.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    progressRef.current = v;
  });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const globeScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '120px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const canRender3D = !prefersReduced && tier !== 'low';
  // Static illustration first; the live globe mounts once the page is idle, the intro has
  // played and the visitor has engaged — keeping WebGL off the critical rendering path.
  const mount3D = canRender3D && idle && introDone && engaged;

  const go = (id: string) => {
    onSoundCue();
    scrollTo(id);
  };

  const reveal = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
          transition: { duration: 1, ease: EASE, delay },
        };
  // The supporting paragraph is the page's largest text block, so it is never hidden:
  // it renders legible from first paint (under the intro curtain) and only drifts into
  // place — keeping Largest Contentful Paint independent of the intro choreography.
  const settle = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { y: 20 },
          animate: introDone ? { y: 0 } : { y: 20 },
          transition: { duration: 1.1, ease: EASE, delay },
        };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-28"
    >
      {/* Aurora backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="aurora animate-aurora-drift left-[-10%] top-[-20%] h-[60vh] w-[60vw] bg-accent/10" />
        <div className="aurora animate-aurora-drift right-[-15%] top-[10%] h-[55vh] w-[45vw] bg-accent/[0.07] [animation-delay:-7s]" />
        <div className="aurora animate-aurora-drift bottom-[-25%] left-[30%] h-[45vh] w-[40vw] bg-ink/[0.04] [animation-delay:-14s]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent" />
      </div>

      {/* Full-bleed globe — right-weighted on desktop, centred behind copy on mobile */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: globeScale }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-55 lg:left-[38%] lg:opacity-100"
      >
        <div className="h-[110%] w-full max-w-[1100px]">
          <WebGLErrorBoundary fallback={<GlobeFallbackVisual />}>
            {mount3D ? (
              <Suspense fallback={<GlobeFallbackVisual />}>
                <motion.div
                  className="h-full w-full"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.6, ease: EASE }}
                >
                  <SupplyChainGlobe3D
                    quality={tier === 'high' ? 'high' : 'mid'}
                    progressRef={progressRef}
                    active={inView}
                  />
                </motion.div>
              </Suspense>
            ) : (
              <GlobeFallbackVisual />
            )}
          </WebGLErrorBoundary>
        </div>
      </motion.div>

      <motion.div
        style={prefersReduced ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-10 sm:px-6 lg:px-8"
      >
        <motion.div
          {...reveal(0.05)}
          className="mb-8 inline-flex w-fit items-center gap-3 rounded-full border border-ink/15 bg-paper-raised/70 py-1.5 pl-1.5 pr-4 backdrop-blur-md"
        >
          <span className="rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-accent">
            BETA
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">
            Predictive supply chain intelligence · 5 industries
          </span>
        </motion.div>

        <h1
          id="hero-title"
          className="font-display text-[clamp(3rem,11vw,9.5rem)] leading-[0.92] tracking-[-0.045em] text-ink"
        >
          <ProximityText text="Predict." play={introDone} delay={0.1} className="block" />
          <ProximityText
            text="Optimize."
            play={introDone}
            delay={0.25}
            className="block"
            gradient={HEADLINE_GRADIENT}
          />
          <ProximityText text="Deliver." play={introDone} delay={0.4} className="block" />
        </h1>

        <div className="mt-10 grid max-w-3xl gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
          <motion.p {...settle(0.6)} className="text-lg leading-relaxed text-ink-soft sm:text-xl">
            From volatile demand to precise supply chain decisions.{' '}
            <span className="text-ink">SANKET</span> fuses a 5-stage ML ensemble, live external
            signals and causal optimization into one calm, probabilistic control plane.
          </motion.p>
        </div>

        <motion.div {...reveal(0.9)} className="mt-9 flex flex-wrap items-center gap-4">
          <MagneticButton
            type="button"
            size="lg"
            cursorTag="RUN SIM"
            onSoundCue={onSoundCue}
            onClick={() => go('sandbox')}
          >
            <Play className="h-4 w-4 fill-current" />
            Try a live forecast
          </MagneticButton>
          <MagneticButton
            type="button"
            size="lg"
            variant="secondary"
            cursorTag="EXPLORE"
            onSoundCue={onSoundCue}
            onClick={() => go('pipeline')}
          >
            See how it works
            <ArrowDownRight className="h-4 w-4 text-accent" />
          </MagneticButton>
          <button
            type="button"
            onClick={() => {
              onSoundCue();
              onOpenBetaModal('enterprise');
            }}
            className="group inline-flex items-center gap-1.5 px-2 py-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-accent"
          >
            Request beta access
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </motion.div>

        <motion.dl
          {...reveal(1.05)}
          className="mt-14 grid max-w-2xl grid-cols-3 gap-6 border-t border-ink/10 pt-6"
        >
          {[
            { k: 'Ensemble stages', v: '5', tone: 'text-ink' },
            { k: 'Zero-shot SKU vectors', v: '768-d', tone: 'text-accent' },
            { k: 'Tenant-isolated tables', v: '31+', tone: 'text-ink' },
          ].map((s) => (
            <div key={s.k} className="flex flex-col-reverse">
              <dt className="mt-1 text-xs text-stone">{s.k}</dt>
              <dd className={cn('font-heading text-2xl font-semibold sm:text-3xl', s.tone)}>{s.v}</dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>

      {/* Floating telemetry card (desktop) */}
      <motion.div
        {...reveal(1.2)}
        aria-hidden="true"
        className="glass-panel glass-blur absolute bottom-28 right-8 z-10 hidden w-72 rounded-2xl p-4 xl:block"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-soft">ENSEMBLE WEIGHTS</span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-accent">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> LIVE
          </span>
        </div>
        {[
          { name: 'Chronos-T5', w: 36, c: 'bg-accent' },
          { name: 'DeepAR', w: 34, c: 'bg-accent' },
          { name: 'LightGBM', w: 30, c: 'bg-ink' },
        ].map((m) => (
          <div key={m.name} className="mt-3">
            <div className="flex justify-between font-mono text-[11px] text-ink-soft">
              <span>{m.name}</span>
              <span className="text-ink">{(m.w / 100).toFixed(2)}</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink/10">
              <motion.div
                className={cn('h-full rounded-full', m.c)}
                initial={{ width: 0 }}
                animate={introDone ? { width: `${m.w * 2.2}%` } : { width: 0 }}
                transition={{ duration: 1.4, ease: EASE, delay: 1.4 }}
              />
            </div>
          </div>
        ))}
        <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3 font-mono text-[10px] text-stone">
          <span>CONFORMAL P90</span>
          <span className="text-accent">94.2% COVERAGE</span>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <div
        aria-hidden="true"
        className="absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.3em] text-stone">SCROLL</span>
        <span className="relative h-10 w-px overflow-hidden bg-ink/15">
          <span className="scan-y absolute inset-x-0 top-0 h-4 bg-accent" />
        </span>
      </div>

      {/* Live external-signal ticker */}
      <div className="marquee relative z-10 border-y border-ink/10 bg-paper-raised/70 py-3 backdrop-blur-md">
        <p className="sr-only">
          Live signal examples:{' '}
          {SIGNAL_TICKER_ITEMS.map((i) => `${i.source} ${i.metric} ${i.delta}`).join('; ')}
        </p>
        <div aria-hidden="true" className="flex overflow-hidden">
          <div className="marquee-track animate-marquee-scroll flex shrink-0 items-center gap-10 pr-10">
            {[...SIGNAL_TICKER_ITEMS, ...SIGNAL_TICKER_ITEMS].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex items-center gap-3 whitespace-nowrap">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    item.severity === 'teal' && 'bg-accent',
                    item.severity === 'blue' && 'bg-accent',
                    item.severity === 'amber' && 'bg-ink'
                  )}
                />
                <span className="font-mono text-[11px] font-semibold tracking-wider text-stone">
                  {item.source}
                </span>
                <span className="text-xs text-ink">{item.metric}</span>
                <span className="font-mono text-[11px] text-ink">{item.delta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
