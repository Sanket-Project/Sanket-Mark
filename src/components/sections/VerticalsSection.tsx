import { type KeyboardEvent, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Cpu, Factory, Leaf, LineChart as LineChartIcon, Pill, Shirt, ShieldCheck, Table2 } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SignatureChart } from '@/components/visuals/SignatureChart';
import { VERTICALS, type VerticalConfig, type VerticalId } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const EASE = [0.16, 1, 0.3, 1] as const;

const VERTICAL_ICONS: Record<VerticalId, typeof Shirt> = {
  apparel: Shirt,
  electronics: Cpu,
  pharma: Pill,
  agriculture: Leaf,
  hardware: Factory,
};

/** A small signature strip that gives each industry its own visual language. */
function VerticalMotif({ v }: { v: VerticalConfig }) {
  switch (v.id) {
    case 'apparel':
      return (
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Size-curve fill</span>
          <div className="flex gap-1.5">
            {[
              ['XS', 72],
              ['S', 94],
              ['M', 99],
              ['L', 97],
              ['XL', 88],
            ].map(([s, f]) => (
              <div key={s} className="flex flex-col items-center gap-1">
                <div className="relative h-8 w-5 overflow-hidden rounded-[4px] bg-slate-800">
                  <motion.div
                    className="absolute inset-x-0 bottom-0 rounded-[4px]"
                    style={{ backgroundColor: v.uiHex }}
                    initial={{ height: 0 }}
                    animate={{ height: `${f}%` }}
                    transition={{ duration: 1, ease: EASE }}
                  />
                </div>
                <span className="font-mono text-[9px] text-slate-400">{s}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'electronics':
      return (
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
          <span>Launch window</span>
          <div className="relative h-1.5 w-40 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ backgroundColor: v.uiHex }}
              initial={{ width: 0 }}
              animate={{ width: '62%' }}
              transition={{ duration: 1.2, ease: EASE }}
            />
          </div>
          <span className="text-white">L+5 / 16 wks</span>
        </div>
      );
    case 'pharma':
      return (
        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="flex items-center gap-2 text-slate-400">
            Lane now
            <span className="rounded-md border border-teal/40 bg-teal/10 px-2 py-0.5 text-teal-bright">4.4 °C</span>
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-bright" /> Part 11 hash chain verified
          </span>
        </div>
      );
    case 'agriculture':
      return (
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
          <span>Monsoon index</span>
          <div className="flex h-8 items-end gap-[3px]">
            {[3, 5, 8, 12, 18, 22, 19, 14, 9, 6, 4, 3].map((h, i) => (
              <motion.span
                key={i}
                className="w-1.5 rounded-t-[2px]"
                style={{ backgroundColor: i >= 4 && i <= 7 ? v.uiHex : '#334155' }}
                initial={{ height: 0 }}
                animate={{ height: h * 1.4 }}
                transition={{ duration: 0.8, ease: EASE, delay: i * 0.04 }}
              />
            ))}
          </div>
        </div>
      );
    case 'hardware':
      return (
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-300">
          {['Factory', 'Regional hub', 'Dealer'].map((n, i) => (
            <span key={n} className="flex items-center gap-2">
              <span className="rounded-md border border-slate-700 bg-obsidian px-2 py-1">{n}</span>
              {i < 2 ? (
                <span className="relative h-px w-8 overflow-hidden bg-slate-700">
                  <span
                    className="scan-x absolute inset-y-0 w-2"
                    style={{ backgroundColor: v.uiHex }}
                  />
                </span>
              ) : null}
            </span>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function VerticalsSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<VerticalId>('apparel');
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const v = VERTICALS.find((x) => x.id === activeId) ?? VERTICALS[0];

  const select = (id: VerticalId, focus = false) => {
    if (id === activeId) return;
    onSoundCue();
    setActiveId(id);
    if (focus) tabRefs.current[VERTICALS.findIndex((x) => x.id === id)]?.focus();
  };

  // WAI-ARIA tabs: arrows move + activate, Home/End jump.
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const n = VERTICALS.length;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + n) % n;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = n - 1;
    if (next !== null) {
      e.preventDefault();
      select(VERTICALS[next].id, true);
    }
  };

  return (
    <section id="verticals" aria-labelledby="verticals-title" className="relative overflow-hidden py-24 sm:py-32">
      {/* Per-vertical ambient identity */}
      <motion.div
        aria-hidden="true"
        className="aurora right-[-10%] top-[20%] h-[60vh] w-[60vw]"
        animate={{ backgroundColor: v.uiHex, opacity: 0.12 }}
        transition={{ duration: 1.2 }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="verticals-title"
          index="04"
          eyebrow="Five industries · five physics"
          title="Domain-native models. Not one-size spreadsheets."
          accent="blue"
          description="Fashion runs on seasonal curves, pharma on 2–8 °C corridors, hardware on lumpy spares. Each vertical ships with its own signals, constraints and telemetry."
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Industry verticals"
          className="mt-12 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] sm:flex-wrap"
        >
          {VERTICALS.map((item, idx) => {
            const Icon = VERTICAL_ICONS[item.id];
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={selected}
                aria-controls="vertical-panel"
                tabIndex={selected ? 0 : -1}
                type="button"
                data-cursor={item.shortLabel.toUpperCase()}
                onClick={() => select(item.id)}
                onKeyDown={(e) => onTabKey(e, idx)}
                className={cn(
                  'relative inline-flex shrink-0 items-center gap-2.5 rounded-full border px-5 py-3 text-sm font-medium transition-colors duration-300',
                  selected ? 'border-white/20 text-white' : 'border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-100'
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'vertical-pill'}
                    className="absolute inset-0 rounded-full"
                    style={{ background: `linear-gradient(120deg, ${item.uiHex}33, transparent 70%)` }}
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                ) : null}
                <Icon className="relative h-4 w-4" style={{ color: selected ? item.uiHex : undefined }} />
                <span className="relative">{item.name}</span>
                <span className="relative font-mono text-[10px] text-slate-400">0{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div
          role="tabpanel"
          id="vertical-panel"
          aria-labelledby={`tab-${v.id}`}
          className="glass-panel relative mt-6 overflow-hidden rounded-[28px]"
          style={{ boxShadow: `0 40px 120px -60px ${v.uiHex}66` }}
        >
          {/* Watermark */}
          <span
            aria-hidden="true"
            className="text-outline pointer-events-none absolute -bottom-6 -right-2 select-none font-display text-[18vw] font-bold leading-none opacity-40 lg:text-[11rem]"
          >
            {v.shortLabel.split(' ')[0].toUpperCase()}
          </span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={v.id}
              initial={prefersReduced ? false : { opacity: 0, y: 24, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -16, filter: 'blur(6px)' }}
              transition={{ duration: 0.55, ease: EASE }}
              className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-12"
            >
              {/* Copy */}
              <div className="flex flex-col gap-7 lg:col-span-5">
                <div>
                  <span
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                    style={{ borderColor: `${v.uiHex}55`, backgroundColor: `${v.uiHex}14`, color: v.uiHex }}
                  >
                    {v.name}
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-semibold leading-tight text-white sm:text-3xl">
                    {v.tagline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">{v.description}</p>
                </div>

                <dl className="grid grid-cols-3 gap-3">
                  {v.kpis.map((kpi) => (
                    <div key={kpi.label} className="flex flex-col-reverse rounded-2xl border border-slate-800/90 bg-void/70 p-3.5">
                      <dt className="mt-1.5">
                        <span className="block text-[11px] font-medium leading-snug text-slate-200">{kpi.label}</span>
                        <span className="mt-0.5 block font-mono text-[10px] text-slate-400">{kpi.delta}</span>
                      </dt>
                      <dd className="font-heading text-xl font-semibold text-white sm:text-2xl">{kpi.value}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="space-y-2.5">
                  {v.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${v.uiHex}22` }}
                      >
                        <Check className="h-2.5 w-2.5" style={{ color: v.uiHex }} />
                      </span>
                      {cap}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Signature visual */}
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
                <div className="rounded-2xl border border-slate-800/90 p-4 sm:p-5" style={{ backgroundColor: '#070B12' }}>
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-heading text-sm font-semibold text-white">{v.chartTitle}</h4>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">{v.motif}</p>
                    </div>
                    <div role="group" aria-label="Chart view" className="inline-flex rounded-lg border border-slate-800 bg-void/70 p-0.5">
                      {(
                        [
                          { id: 'chart', label: 'Chart', icon: LineChartIcon },
                          { id: 'table', label: 'Table', icon: Table2 },
                        ] as const
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          aria-pressed={view === b.id}
                          onClick={() => setView(b.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px]',
                            view === b.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                          )}
                        >
                          <b.icon className="h-3 w-3" />
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-slate-300">
                    <li className="flex items-center gap-2">
                      {v.chartType === 'harvest' || v.chartType === 'echelon' ? (
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: v.accentHex }} />
                      ) : (
                        <span className="h-0 w-4 border-t-2" style={{ borderColor: v.accentHex }} />
                      )}
                      {v.primaryLabel}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: v.secondaryHex }} />
                      {v.secondaryLabel}
                    </li>
                    {v.chartType === 'seasonal' || v.chartType === 'lifecycle' ? (
                      <li className="flex items-center gap-2">
                        <span className="h-2.5 w-4 rounded-sm" style={{ backgroundColor: `${v.accentHex}33` }} /> P10–P90
                      </li>
                    ) : null}
                  </ul>

                  {view === 'chart' ? (
                    <SignatureChart vertical={v} />
                  ) : (
                    <div className="max-h-[300px] overflow-auto" data-lenis-prevent>
                      <table className="w-full text-left font-mono text-xs">
                        <caption className="sr-only">{v.chartTitle}</caption>
                        <thead className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                          <tr>
                            <th scope="col" className="px-3 py-2">Period</th>
                            <th scope="col" className="px-3 py-2 text-right">{v.primaryLabel}</th>
                            <th scope="col" className="px-3 py-2 text-right">{v.secondaryLabel}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 text-slate-200">
                          {v.chartData.map((d) => (
                            <tr key={d.label}>
                              <th scope="row" className="px-3 py-2 font-normal text-slate-400">{d.label}</th>
                              <td className="tabular-nums px-3 py-2 text-right">{d.primary.toLocaleString()}</td>
                              <td className="tabular-nums px-3 py-2 text-right">{d.secondary.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-2 text-right font-mono text-[10px] text-slate-400">Illustrative benchmark data</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-void/60 px-4 py-3.5">
                  <VerticalMotif v={v} />
                </div>

                {v.auditNote ? (
                  <p className="flex items-center gap-2.5 rounded-xl border border-teal/30 bg-teal/[0.07] px-4 py-3 font-mono text-[11px] text-teal-bright">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    {v.auditNote}
                  </p>
                ) : null}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
