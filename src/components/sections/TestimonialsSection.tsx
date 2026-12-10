import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TiltCard } from '@/components/ui/TiltCard';
import { TESTIMONIALS } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const EASE = [0.16, 1, 0.3, 1] as const;
const INTERVAL_MS = 7000;

interface TestimonialsSectionProps {
  onSoundCue: () => void;
  onRequestCaseStudy: () => void;
}

export function TestimonialsSection({ onSoundCue, onRequestCaseStudy }: TestimonialsSectionProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [playing, setPlaying] = useState(!prefersReduced);
  const [hovered, setHovered] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const item = TESTIMONIALS[index];

  const go = useCallback((delta: number) => {
    setDirection(delta);
    setIndex((i) => (i + delta + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  // Auto-advance with a visible progress bar; pauses on hover/focus or when toggled off.
  useEffect(() => {
    if (!playing || hovered || prefersReduced) {
      if (progressRef.current) progressRef.current.style.transition = 'none';
      return;
    }
    const bar = progressRef.current;
    if (bar) {
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      void bar.offsetWidth;
      bar.style.transition = `transform ${INTERVAL_MS}ms linear`;
      bar.style.transform = 'scaleX(1)';
    }
    const id = window.setTimeout(() => go(1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, playing, hovered, prefersReduced, go]);

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="testimonials-title"
          index="07"
          eyebrow="Beta partner outcomes"
          title="What supply chain leaders are seeing."
          accent="amber"
          aside={
            <p className="max-w-[16rem] font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-slate-400">
              Representative beta scenarios. Names and companies are illustrative placeholders.
            </p>
          }
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          {/* Quote carousel */}
          <div
            className="glass-panel relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] p-7 sm:p-10 lg:col-span-8"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            role="region"
            aria-roledescription="carousel"
            aria-label="Customer quotes"
          >
            <span aria-hidden="true" className="pointer-events-none absolute -left-4 -top-16 select-none font-display text-[16rem] leading-none text-white/[0.04]">
              “
            </span>

            <div aria-live={playing && !hovered ? 'off' : 'polite'} className="relative">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.figure
                  key={item.author}
                  custom={direction}
                  initial={prefersReduced ? false : { opacity: 0, x: direction * 40, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={prefersReduced ? undefined : { opacity: 0, x: direction * -40, filter: 'blur(8px)' }}
                  transition={{ duration: 0.6, ease: EASE }}
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${TESTIMONIALS.length}`}
                >
                  <span className="inline-flex rounded-full border border-teal/30 bg-teal/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-teal-bright">
                    {item.impact}
                  </span>
                  <blockquote className="mt-6 font-heading text-2xl font-medium leading-snug text-white sm:text-[2rem]">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-electric/40 to-teal/40 font-heading text-sm font-semibold text-white"
                    >
                      {item.author
                        .split(' ')
                        .filter((p) => !p.endsWith('.'))
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join('')}
                    </span>
                    <span>
                      <span className="block font-heading text-sm font-semibold text-white">{item.author}</span>
                      <span className="block text-xs text-slate-400">
                        {item.role} · {item.company}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="relative mt-10 flex items-center justify-between gap-4">
              <div className="flex flex-1 items-center gap-2" aria-hidden="true">
                {TESTIMONIALS.map((t, i) => (
                  <span key={t.author} className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    {i < index ? <span className="absolute inset-0 bg-slate-400" /> : null}
                    {i === index ? (
                      <span
                        ref={progressRef}
                        className="absolute inset-0 origin-left bg-teal-bright"
                        style={{ transform: playing && !prefersReduced ? 'scaleX(0)' : 'scaleX(1)' }}
                      />
                    ) : null}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {!prefersReduced ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      setPlaying((p) => !p);
                    }}
                    aria-label={playing ? 'Pause auto-rotation' : 'Resume auto-rotation'}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                ) : null}
                {[
                  { d: -1, label: 'Previous quote', Icon: ArrowLeft },
                  { d: 1, label: 'Next quote', Icon: ArrowRight },
                ].map(({ d, label, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      go(d);
                    }}
                    aria-label={label}
                    data-cursor={d > 0 ? 'NEXT' : 'PREV'}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 text-slate-300 transition-colors hover:border-teal/60 hover:text-teal-bright"
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Case study teaser */}
          <TiltCard as="article" className="lg:col-span-4" glowColor="rgba(245, 158, 11, 0.18)" cursorTag="CASE STUDY">
            <div className="flex h-full flex-col justify-between gap-8 p-7 sm:p-8">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-bright">Case study · Pharma cold-chain</p>
                <h3 className="mt-4 font-heading text-xl font-semibold leading-snug text-white">
                  How a biologics distributor reached zero temperature excursions across 1,240 lanes.
                </h3>
              </div>

              {/* Simple decorative excursion trace */}
              <svg viewBox="0 0 300 90" className="w-full" aria-hidden="true" fill="none">
                <rect x="0" y="18" width="300" height="54" fill="#11A898" fillOpacity="0.07" />
                <line x1="0" y1="18" x2="300" y2="18" stroke="#D97706" strokeDasharray="4 5" />
                <line x1="0" y1="72" x2="300" y2="72" stroke="#64748B" strokeDasharray="4 5" />
                <path d="M0 52 C40 50, 60 40, 90 38 S140 24, 170 30 S220 50, 250 46 S290 42, 300 44" stroke="#2DD4BF" strokeWidth="2" />
                <circle cx="170" cy="30" r="5" fill="#070B12" />
                <circle cx="170" cy="30" r="3.5" fill="#2DD4BF" />
              </svg>

              <dl className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-5">
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs text-slate-400">excursions in 9 months</dt>
                  <dd className="font-heading text-3xl font-semibold text-white">0</dd>
                </div>
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs text-slate-400">earlier drift alerts</dt>
                  <dd className="font-heading text-3xl font-semibold text-white">4 h</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onRequestCaseStudy}
                className={cn(
                  'group inline-flex w-fit items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-amber-bright'
                )}
              >
                Request the full case study
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
