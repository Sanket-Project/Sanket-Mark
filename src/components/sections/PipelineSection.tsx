import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Cpu, Database, GitMerge, ShieldCheck, Sparkles } from 'lucide-react';
import { PIPELINE_STAGES } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

gsap.registerPlugin(ScrollTrigger);

const STAGE_ICONS = [Database, Sparkles, Cpu, GitMerge, ShieldCheck];

export function PipelineSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const section = sectionRef.current;
    const container = trackContainerRef.current;
    const track = trackRef.current;
    if (!section || !container || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - container.clientWidth);

      const tween = gsap.fromTo(
        track,
        { x: 0 },
        {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            end: 'bottom 35%',
            scrub: 0.75,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                PIPELINE_STAGES.length - 1,
                Math.floor(self.progress * PIPELINE_STAGES.length)
              );
              setActiveIndex(idx);
            },
          },
        }
      );

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [prefersReduced]);

  const scrollToCard = (idx: number) => {
    onSoundCue();
    setActiveIndex(idx);
    const container = trackContainerRef.current;
    const card = trackRef.current?.children[idx] as HTMLElement | undefined;
    if (container && card && window.innerWidth < 1024) {
      card.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    } else if (trackRef.current && container) {
      const maxShift = Math.max(0, trackRef.current.scrollWidth - container.clientWidth);
      const targetX = -(maxShift * (idx / (PIPELINE_STAGES.length - 1)));
      gsap.to(trackRef.current, { x: targetX, duration: 0.45, ease: 'power2.out' });
    }
  };

  return (
    <section ref={sectionRef} id="pipeline" className="relative overflow-hidden py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-teal-bright">
              05 // HOW IT WORKS — 5-STAGE ML PIPELINE
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              From Raw Signal to Autonomous Replenishment.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Five deterministic inference stages convert live external signals into calibrated
              purchase orders and 21 CFR Part 11 signed audit logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PIPELINE_STAGES.map((stage, idx) => (
              <button
                key={stage.step}
                type="button"
                onClick={() => scrollToCard(idx)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 font-mono text-xs transition-all',
                  activeIndex === idx
                    ? 'border-teal/60 bg-teal/15 text-teal-bright'
                    : 'border-slate-800 bg-obsidian text-slate-400 hover:text-slate-200'
                )}
              >
                STAGE {stage.step}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Pipeline Track */}
        <div
          ref={trackContainerRef}
          className="mt-10 overflow-x-auto pb-4 lg:overflow-hidden lg:pb-2"
        >
          <div ref={trackRef} className="flex w-max gap-5 lg:gap-6 will-change-transform">
            {PIPELINE_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[idx] ?? Cpu;
              const isActive = idx === activeIndex;
              const accentBorder =
                stage.accent === 'teal'
                  ? 'border-teal/40'
                  : stage.accent === 'amber'
                    ? 'border-amber/40'
                    : 'border-electric/40';
              const accentText =
                stage.accent === 'teal'
                  ? 'text-teal-bright'
                  : stage.accent === 'amber'
                    ? 'text-amber-bright'
                    : 'text-electric-bright';

              return (
                <article
                  key={stage.step}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={cn(
                    'glass-card relative flex w-[305px] shrink-0 flex-col justify-between rounded-3xl p-6 transition-all duration-300 sm:w-[375px]',
                    isActive
                      ? `${accentBorder} shadow-[0_0_40px_-18px_rgba(45,212,191,0.45)]`
                      : 'border-slate-800/80'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={cn('font-heading text-3xl font-bold tabular-nums', accentText)}
                      >
                        {stage.step}
                      </span>
                      <span className="rounded-full border border-slate-700/70 bg-void/80 px-2.5 py-1 font-mono text-[10px] text-slate-300">
                        {stage.latency}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-void/90">
                        <Icon className={cn('h-5 w-5', accentText)} />
                      </span>
                      <div>
                        <div className={cn('font-mono text-[11px] uppercase tracking-wider', accentText)}>
                          {stage.subtitle}
                        </div>
                        <h3 className="font-heading text-lg font-bold text-white">{stage.title}</h3>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300">{stage.details}</p>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {stage.stackTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-slate-800 bg-obsidian px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-void/85 px-3 py-2 font-mono text-[11px] text-slate-300">
                      <span className="truncate">{stage.codeArtifact}</span>
                      {idx < PIPELINE_STAGES.length - 1 ? (
                        <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      ) : null}
                    </div>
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
