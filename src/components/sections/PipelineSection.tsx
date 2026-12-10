import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, Database, GitMerge, ShieldCheck, Sparkles } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';
import { PIPELINE_STAGES } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { useSmoothScroll } from '@/providers/SmoothScrollProvider';
import { cn } from '@/utils/cn';

gsap.registerPlugin(ScrollTrigger);

const InventoryHelix3D = lazy(() => import('@/components/three/InventoryHelix3D'));

const STAGE_ICONS = [Database, Sparkles, Cpu, GitMerge, ShieldCheck];
const ACCENT = {
  blue: { text: 'text-electric-bright', border: 'border-electric/50', hex: '#60A5FA' },
  teal: { text: 'text-teal-bright', border: 'border-teal/50', hex: '#2DD4BF' },
  amber: { text: 'text-amber-bright', border: 'border-amber/50', hex: '#FBBF24' },
} as const;

/**
 * "How it works" — the 5-stage ML pipeline as a pinned horizontal timeline.
 * Desktop (≥1024px, motion allowed): GSAP ScrollTrigger pins the stage and scrubs the
 * track sideways while a WebGL helix spins in step. Mobile / reduced motion: a native
 * scroll-snap carousel with the same progress rail.
 */
export function PipelineSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const tier = useDeviceTier();
  const { scrollTo, getLenis } = useSmoothScroll();

  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);

  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);

  const applyProgress = (p: number) => {
    progressRef.current = p;
    if (railFillRef.current) railFillRef.current.style.transform = `scaleX(${p})`;
    const idx = Math.min(PIPELINE_STAGES.length - 1, Math.floor(p * PIPELINE_STAGES.length * 0.999));
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  };

  // Keep ScrollTrigger in lock-step with Lenis' smooth scroll, and re-measure the pin
  // whenever the page height settles to a new value (lazy sections, web fonts).
  useEffect(() => {
    const offScroll = getLenis()?.on('scroll', () => ScrollTrigger.update());
    let timer = 0;
    let lastHeight = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    });
    ro.observe(document.body);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      offScroll?.();
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [getLenis]);

  // Pinned horizontal scroll (desktop + motion OK)
  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      setPinned(true);
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyProgress(self.progress),
        },
      });
      triggerRef.current = tween.scrollTrigger ?? null;
      return () => {
        triggerRef.current = null;
        setPinned(false);
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { x: 0 });
      };
    });
    return () => mm.revert();
  }, []);

  // Native carousel progress (mobile / reduced motion)
  useEffect(() => {
    if (pinned) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const onScroll = () => {
      const max = vp.scrollWidth - vp.clientWidth;
      applyProgress(max > 0 ? vp.scrollLeft / max : 0);
    };
    vp.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => vp.removeEventListener('scroll', onScroll);
  }, [pinned]);

  // Lazy-mount the helix as the section approaches; pause it offscreen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ioNear = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    const ioView = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    ioNear.observe(el);
    ioView.observe(el);
    return () => {
      ioNear.disconnect();
      ioView.disconnect();
    };
  }, []);

  const jumpTo = (idx: number) => {
    onSoundCue();
    const st = triggerRef.current;
    if (pinned && st) {
      const target = st.start + (st.end - st.start) * (idx / (PIPELINE_STAGES.length - 1));
      scrollTo(target, { offset: 0 });
      return;
    }
    const vp = viewportRef.current;
    const card = trackRef.current?.children[idx] as HTMLElement | undefined;
    if (vp && card) {
      vp.scrollTo({ left: card.offsetLeft - 16, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const showHelix = near && !prefersReduced && tier !== 'low';

  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="relative">
      <div
        ref={stageRef}
        className="relative flex flex-col justify-center overflow-hidden py-24 sm:py-32 lg:h-[100svh] lg:py-0"
      >
        {/* WebGL helix backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70">
          {showHelix ? (
            <WebGLErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <InventoryHelix3D progressRef={progressRef} active={inView} />
              </Suspense>
            </WebGLErrorBoundary>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-void via-transparent to-void" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="pipeline-title"
            index="05"
            eyebrow="How it works"
            title="From raw signal to autonomous replenishment."
            accent="teal"
            description="Five deterministic inference stages turn live signals into calibrated purchase orders and signed audit logs."
          />

          {/* Progress rail */}
          <div className="mt-10" role="group" aria-label="Pipeline stages">
            <div className="relative h-px w-full bg-slate-800">
              <div ref={railFillRef} className="absolute inset-0 origin-left bg-sanket-line" style={{ transform: 'scaleX(0)' }} />
            </div>
            <ol className="mt-4 grid grid-cols-5 gap-2">
              {PIPELINE_STAGES.map((s, i) => (
                <li key={s.step}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    aria-current={active === i ? 'step' : undefined}
                    className={cn(
                      'group flex w-full flex-col items-start gap-1 text-left transition-colors',
                      active === i ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    )}
                  >
                    <span className={cn('font-mono text-[11px] tracking-[0.18em]', active === i && ACCENT[s.accent].text)}>
                      STAGE {s.step}
                    </span>
                    <span className="hidden text-xs leading-snug md:block">{s.subtitle}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Track */}
        <div
          ref={viewportRef}
          className={cn(
            'relative mt-10 w-full',
            pinned ? 'overflow-visible' : 'snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:thin]'
          )}
        >
          <div
            ref={trackRef}
            className="flex w-max gap-5 px-4 will-change-transform sm:px-6 lg:gap-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
          >
            {PIPELINE_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[idx] ?? Cpu;
              const tone = ACCENT[stage.accent];
              const isActive = idx === active;
              return (
                <article
                  key={stage.step}
                  aria-labelledby={`stage-${stage.step}`}
                  className={cn(
                    'glass-card relative flex w-[84vw] shrink-0 snap-center flex-col justify-between rounded-[28px] p-7 transition-[border-color,box-shadow,transform] duration-500 sm:w-[420px] lg:w-[460px]',
                    isActive ? `${tone.border} -translate-y-1` : 'border-slate-800/80'
                  )}
                  style={isActive ? { boxShadow: `0 30px 80px -40px ${tone.hex}88` } : undefined}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'font-display text-7xl font-bold leading-none transition-colors duration-500',
                          isActive ? tone.text : 'text-outline'
                        )}
                      >
                        {stage.step}
                      </span>
                      <span className="rounded-full border border-slate-700/70 bg-void/80 px-3 py-1 font-mono text-[10px] text-slate-300">
                        {stage.latency}
                      </span>
                    </div>

                    <div className="mt-7 flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-700/80 bg-void/90">
                        <Icon className={cn('h-5 w-5', tone.text)} />
                      </span>
                      <div>
                        <p className={cn('font-mono text-[10px] uppercase tracking-[0.18em]', tone.text)}>
                          Stage {stage.step} · {stage.subtitle}
                        </p>
                        <h3 id={`stage-${stage.step}`} className="font-heading text-xl font-semibold text-white">
                          {stage.title}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-slate-300">{stage.details}</p>
                  </div>

                  <div className="mt-7 space-y-3">
                    <ul className="flex flex-wrap gap-1.5">
                      {stage.stackTags.map((tag) => (
                        <li key={tag} className="rounded-full border border-slate-800 bg-obsidian px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <p className="truncate rounded-xl border border-slate-800/90 bg-void/85 px-3 py-2.5 font-mono text-[11px] text-slate-200">
                      <span className={tone.text}>›</span> {stage.codeArtifact}
                      {isActive ? <span className="ml-0.5 animate-blink-caret text-teal-bright">▍</span> : null}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
