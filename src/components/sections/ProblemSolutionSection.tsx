import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Layers, SplitSquareHorizontal } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

type CompareMode = 'split' | 'chaos' | 'clarity';

const CHAOS_POINTS = [
  {
    title: 'Disconnected ERP & CSV Silos',
    detail: 'Weekly spreadsheet reconciliations lag behind real demand shifts by 10–14 days.',
    tag: '+38% Bullwhip Error',
  },
  {
    title: 'Zero-History SKU Blindness',
    detail: 'New seasonal launches and hardware SKUs rely on planner guesswork instead of vectors.',
    tag: 'Cold-Start Stockouts',
  },
  {
    title: 'Blind Blanket Markdowns',
    detail: 'Reactive end-of-season clearance erodes margin without isolating price elasticity.',
    tag: '-24% Margin Leak',
  },
  {
    title: 'Manual Cold-Chain Audits',
    detail: 'Fragmented thermal logs fail 21 CFR Part 11 scrutiny during FDA & QA batch inspections.',
    tag: 'GxP Compliance Risk',
  },
];

const CLARITY_POINTS = [
  {
    title: 'Unified PostgreSQL RLS & WebSocket Bus',
    detail: '31+ tenant-isolated tables fuse POS, ERP, weather, Trends, Reddit & FDA feeds in 42ms.',
    tag: 'Single Source of Truth',
  },
  {
    title: '768-Dim Zero-Shot Ensemble',
    detail: 'Chronos + DeepAR + LightGBM predict day-one velocity for unreleased SKUs immediately.',
    tag: '89%+ Cold-Start Accuracy',
  },
  {
    title: 'Causal Elasticity & RL Replenishment',
    detail: 'Double-ML separates true discount lift while RL balances safety stock and EOQ across hubs.',
    tag: '+14.2% Net Margin Lift',
  },
  {
    title: 'Immutable 21 CFR Part 11 Ledger',
    detail: 'SHA-256 chained audit logs, signed batch releases, and 2°C–8°C excursion prevention.',
    tag: '100% Audit Ready',
  },
];

export function ProblemSolutionSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<CompareMode>('split');

  const handleMode = (next: CompareMode) => {
    onSoundCue();
    setMode(next);
  };

  return (
    <section id="problem-solution" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-amber-bright">
              01 // THE PARADIGM SHIFT
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Supply chains are chaotic. Your decisions shouldn’t be.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Legacy demand planning breaks when weather shifts, viral social spikes hit, or cold-chain
              lanes drift. Compare reactive spreadsheets against SANKET’s probabilistic operating core.
            </p>
          </div>

          {/* Interactive View Switcher */}
          <div
            role="group"
            aria-label="Comparison view mode"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-800 bg-obsidian p-1"
          >
            {(
              [
                { id: 'split', label: 'Split View', icon: SplitSquareHorizontal },
                { id: 'chaos', label: 'Legacy Chaos', icon: AlertTriangle },
                { id: 'clarity', label: 'SANKET Clarity', icon: Layers },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = mode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleMode(btn.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-medium transition-all',
                    active
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Comparison Grid */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Chaos Panel */}
          {mode !== 'clarity' ? (
            <motion.div
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0.9, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4 }}
              className={cn(
                'relative overflow-hidden rounded-3xl border border-amber/25 bg-gradient-to-b from-[#16100C]/90 to-[#090709] p-6 sm:p-8',
                mode === 'chaos' && 'lg:col-span-2'
              )}
            >
              <div className="flex items-center justify-between border-b border-amber/15 pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber/35 bg-amber/10 text-amber-bright">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-white">
                      Fragmented Legacy Stack
                    </h3>
                    <p className="font-mono text-xs text-amber-bright">
                      STATIC POINT FORECASTS · DELAYED SIGNALS
                    </p>
                  </div>
                </div>
                <span className="hidden rounded-full border border-amber/30 bg-amber/10 px-3 py-1 font-mono text-[11px] text-amber-bright sm:inline-block">
                  MAPE 28–42%
                </span>
              </div>

              {/* Volatile Signal SVG */}
              <div className="my-6 rounded-2xl border border-amber/15 bg-void/65 p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>UNHEDGED DEMAND VS. SAFETY STOCK</span>
                  <span className="text-amber-bright">STOCKOUT / OVERSTOCK SWING</span>
                </div>
                <svg viewBox="0 0 420 90" className="h-20 w-full" fill="none" aria-hidden="true">
                  <path
                    d="M0 64 L38 22 L76 76 L118 14 L156 80 L204 28 L244 74 L288 18 L334 78 L378 30 L420 58"
                    stroke="#F59E0B"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                  <path
                    d="M0 46 L420 46"
                    stroke="#64748B"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {CHAOS_POINTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-800/80 bg-void/55 p-4"
                  >
                    <span className="inline-block rounded bg-amber/15 px-2 py-0.5 font-mono text-[10px] text-amber-bright">
                      {item.tag}
                    </span>
                    <h4 className="mt-2 font-heading text-sm font-bold text-slate-100">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}

          {/* Clarity Panel */}
          {mode !== 'chaos' ? (
            <motion.div
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0.9, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4 }}
              className={cn(
                'relative overflow-hidden rounded-3xl border border-teal/30 bg-gradient-to-b from-[#0A1622]/90 to-[#060B12] p-6 sm:p-8 shadow-[0_0_60px_-25px_rgba(20,184,166,0.35)]',
                mode === 'clarity' && 'lg:col-span-2'
              )}
            >
              <div className="flex items-center justify-between border-b border-teal/20 pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal/40 bg-teal/15 text-teal-bright">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-white">
                      SANKET Predictive Core
                    </h3>
                    <p className="font-mono text-xs text-teal-bright">
                      PROBABILISTIC P10/P50/P90 · AUTONOMOUS RL
                    </p>
                  </div>
                </div>
                <span className="hidden rounded-full border border-teal/35 bg-teal/15 px-3 py-1 font-mono text-[11px] text-teal-bright sm:inline-block">
                  94.2% CONFORMAL
                </span>
              </div>

              {/* Calibrated Confidence Envelope SVG */}
              <div className="my-6 rounded-2xl border border-teal/20 bg-void/65 p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>CALIBRATED P10–P90 ENVELOPE + RL REPLENISHMENT</span>
                  <span className="text-teal-bright">OPTIMAL SERVICE LEVEL</span>
                </div>
                <svg viewBox="0 0 420 90" className="h-20 w-full" fill="none" aria-hidden="true">
                  <path
                    d="M0 54 C70 48, 140 30, 210 34 C280 38, 350 20, 420 24 L420 60 C350 54, 280 68, 210 64 C140 60, 70 72, 0 74 Z"
                    fill="url(#clarityBand)"
                    fillOpacity="0.28"
                  />
                  <path
                    d="M0 64 C70 59, 140 45, 210 49 C280 53, 350 37, 420 42"
                    stroke="#2DD4BF"
                    strokeWidth="2.6"
                  />
                  <defs>
                    <linearGradient id="clarityBand" x1="0" y1="0" x2="420" y2="0" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#3B82F6" />
                      <stop offset="1" stopColor="#14B8A6" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {CLARITY_POINTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-800/80 bg-void/55 p-4"
                  >
                    <span className="inline-block rounded bg-teal/15 px-2 py-0.5 font-mono text-[10px] text-teal-bright">
                      {item.tag}
                    </span>
                    <h4 className="mt-2 font-heading text-sm font-bold text-slate-100">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
