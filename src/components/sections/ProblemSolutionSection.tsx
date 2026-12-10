import { type KeyboardEvent, type PointerEvent, useCallback, useRef } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowRight, GripVertical } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal, RevealItem } from '@/components/ui/Reveal';
import { ChaosClarityCanvas } from '@/components/visuals/ChaosClarityCanvas';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const SHIFTS = [
  {
    from: 'Disconnected ERP & CSV silos',
    fromDetail: 'Weekly spreadsheet reconciliation lags real demand by 10–14 days.',
    fromTag: '+38% bullwhip error',
    to: 'One RLS-isolated signal fabric',
    toDetail: '31+ tenant-scoped tables fuse POS, ERP, weather, Trends, Reddit & FDA feeds in 42 ms.',
    toTag: 'Single source of truth',
  },
  {
    from: 'Zero-history SKU blindness',
    fromDetail: 'New launches run on planner guesswork until week-one sales arrive.',
    fromTag: 'Cold-start stockouts',
    to: 'Zero-shot Chronos priors',
    toDetail: '768-dim embeddings give unreleased SKUs a calibrated forecast on day one.',
    toTag: '89% cold-start accuracy',
  },
  {
    from: 'Blanket end-of-season markdowns',
    fromDetail: 'Reactive clearance erodes margin without isolating real price elasticity.',
    fromTag: '-24% margin leak',
    to: 'Causal markdown ladders',
    toDetail: 'Double-ML isolates true discount lift; RL balances safety stock & EOQ across hubs.',
    toTag: '+14.2% net margin',
  },
  {
    from: 'Manual cold-chain audits',
    fromDetail: 'Fragmented thermal logs fail 21 CFR Part 11 scrutiny at inspection time.',
    fromTag: 'GxP compliance risk',
    to: 'Hash-chained Part 11 ledger',
    toDetail: 'E-signed batch releases and 2–8 °C excursion alerts hours before they happen.',
    toTag: '100% audit ready',
  },
];

export function ProblemSolutionSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef(0.62);
  const userControlled = useRef(false);
  const dragging = useRef(false);
  const dividerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  // Divider updates bypass React: write the DOM + ARIA directly (runs on every scroll tick).
  const setSplit = useCallback((v: number) => {
    const clamped = Math.max(0.04, Math.min(0.96, v));
    splitRef.current = clamped;
    if (dividerRef.current) dividerRef.current.style.left = `${clamped * 100}%`;
    const pct = Math.round(clamped * 100);
    handleRef.current?.setAttribute('aria-valuenow', String(pct));
    handleRef.current?.setAttribute('aria-valuetext', `${pct}% legacy view, ${100 - pct}% SANKET view`);
  }, []);

  // Until the visitor grabs the divider, scrolling sweeps it from chaos to clarity.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start 85%', 'end 25%'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (userControlled.current || prefersReduced) return;
    setSplit(0.86 - v * 0.62);
  });

  const updateFromPointer = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSplit((clientX - rect.left) / rect.width);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    userControlled.current = true;
    dragging.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updateFromPointer(e.clientX);
    onSoundCue();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) updateFromPointer(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.04;
    let next: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = splitRef.current - step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = splitRef.current + step;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = 1;
    if (next !== null) {
      e.preventDefault();
      userControlled.current = true;
      setSplit(next);
    }
  };

  const initialPct = Math.round(splitRef.current * 100);

  return (
    <section
      ref={sectionRef}
      id="problem-solution"
      aria-labelledby="problem-solution-title"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="problem-solution-title"
          index="01"
          eyebrow="The paradigm shift"
          title="Supply chains are chaotic. Your decisions shouldn’t be."
          accent="amber"
          description={
            <>
              Legacy planning amplifies every wobble upstream — the bullwhip effect. Drag the divider
              (or just keep scrolling) to watch SANKET turn that noise into a calibrated, actionable
              band.
            </>
          }
        />

        {/* Interactive split stage */}
        <div
          ref={stageRef}
          className="relative mt-14 h-[380px] select-none overflow-hidden rounded-[28px] border border-slate-800/80 bg-obsidian/60 sm:h-[460px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          data-cursor="DRAG"
          style={{ touchAction: 'pan-y' }}
        >
          <ChaosClarityCanvas splitRef={splitRef} className="absolute inset-0 h-full w-full" />
          <p className="sr-only">
            Animated comparison. Left: four supply-chain echelons whose order swings grow larger
            upstream, triggering stockouts and overstock. Right: SANKET’s calibrated P10 to P90
            forecast band with actual demand landing inside it.
          </p>

          {/* Corner labels */}
          <div className="pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6">
            <p className="font-mono text-[10px] tracking-[0.22em] text-amber-bright">LEGACY STACK</p>
            <p className="mt-1 font-heading text-lg font-semibold text-white sm:text-2xl">Bullwhip chaos</p>
            <p className="mt-1 font-mono text-[11px] text-slate-300">MAPE 28–42% · static point forecasts</p>
          </div>
          <div className="pointer-events-none absolute right-4 top-4 text-right sm:right-6 sm:top-6">
            <p className="font-mono text-[10px] tracking-[0.22em] text-teal-bright">SANKET CORE</p>
            <p className="mt-1 font-heading text-lg font-semibold text-white sm:text-2xl">Calibrated clarity</p>
            <p className="mt-1 font-mono text-[11px] text-slate-300">94.2% conformal coverage · P10/P50/P90</p>
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 hidden items-center gap-4 font-mono text-[10px] text-slate-300 sm:flex sm:left-6">
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-red-400" /> Factory orders</span>
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-amber-200/70" /> Retail demand</span>
          </div>
          <div className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-4 font-mono text-[10px] text-slate-300 sm:flex sm:right-6">
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-teal-bright" /> P50 forecast</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-teal/25" /> P10–P90</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-slate-200" /> Actuals</span>
          </div>

          {/* Divider + accessible slider handle */}
          <div
            ref={dividerRef}
            className="absolute inset-y-0 z-10 w-px bg-gradient-to-b from-transparent via-white/80 to-transparent"
            style={{ left: `${initialPct}%` }}
          >
            <div
              ref={handleRef}
              role="slider"
              tabIndex={0}
              aria-label="Compare legacy chaos with SANKET clarity"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={initialPct}
              aria-valuetext={`${initialPct}% legacy view, ${100 - initialPct}% SANKET view`}
              onKeyDown={onKeyDown}
              className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-void/80 text-white shadow-[0_0_40px_rgba(45,212,191,0.35)] backdrop-blur-md transition-transform hover:scale-110"
            >
              <GripVertical className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Before → after ledger */}
        <Reveal stagger={0.1} className="mt-14 divide-y divide-slate-800/80 border-y border-slate-800/80">
          {SHIFTS.map((row, i) => (
            <RevealItem
              key={row.from}
              className="group grid gap-6 py-7 md:grid-cols-[3rem_1fr_auto_1fr] md:items-start md:gap-8"
            >
              <span className="font-mono text-xs text-slate-400">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <span className="inline-block rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-bright">
                  {row.fromTag}
                </span>
                <h3 className="mt-3 font-heading text-lg font-semibold text-slate-300 line-through decoration-amber/50 decoration-1">
                  {row.from}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{row.fromDetail}</p>
              </div>
              <motion.span
                aria-hidden="true"
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-700 text-slate-400 transition-colors duration-300 group-hover:border-teal/60 group-hover:text-teal-bright md:flex"
              >
                <ArrowRight className="h-4 w-4" />
              </motion.span>
              <div>
                <span className="inline-block rounded-full border border-teal/30 bg-teal/10 px-2.5 py-0.5 font-mono text-[10px] text-teal-bright">
                  {row.toTag}
                </span>
                <h3 className="mt-3 font-heading text-lg font-semibold text-white">{row.to}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{row.toDetail}</p>
              </div>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
