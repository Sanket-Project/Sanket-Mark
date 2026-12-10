import { type CSSProperties, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Play, RefreshCw, Table2, LineChart as LineChartIcon, Zap } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import {
  generateForecastSimulation,
  type ForecastSimInput,
  type VerticalId,
  VERTICALS,
} from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

/* Chart palette — validated for CVD separation on the #070B12 chart surface. */
const C = {
  forecast: '#11A898',
  forecastBright: '#2DD4BF',
  baseline: '#D97706',
  actual: '#E2E8F0',
  grid: 'rgba(148,163,184,0.10)',
  axis: '#94A3B8',
  surface: '#070B12',
};

const DEFAULT_INPUT: ForecastSimInput = {
  vertical: 'apparel',
  skuType: 'seasonal',
  baseWeeklyUnits: 680,
  priceDeltaPct: -10,
  signalShock: 'viral-trends',
};

interface ForecastSandboxSectionProps {
  onSoundCue: () => void;
  onChimeCue: () => void;
}

interface Row {
  week: string;
  actual: number | null;
  p10: number | null;
  p50: number | null;
  p90: number | null;
  baselineNoPriceChange: number | null;
}

function ForecastTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload: Row }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const pt = payload[0].payload;
  const row = (key: string, color: string, value: string, dashed = false) => (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-2 text-slate-400">
        <span
          className="inline-block h-0 w-3.5 border-t-2"
          style={{ borderColor: color, borderStyle: dashed ? 'dashed' : 'solid' }}
        />
        {key}
      </span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
  return (
    <div className="glass-panel min-w-[210px] space-y-1.5 rounded-xl px-3.5 py-3 font-mono text-[11px]">
      <div className="mb-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">{label}</div>
      {pt.actual !== null ? row('Actual', C.actual, `${pt.actual.toLocaleString()} u`) : null}
      {pt.p50 !== null ? (
        <>
          {row('P50 forecast', C.forecastBright, `${pt.p50.toLocaleString()} u`)}
          {row('P10–P90', C.forecast, `${pt.p10?.toLocaleString()}–${pt.p90?.toLocaleString()}`)}
          {pt.baselineNoPriceChange !== null
            ? row('No price change', C.baseline, `${pt.baselineNoPriceChange.toLocaleString()} u`, true)
            : null}
        </>
      ) : null}
    </div>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  const layoutId = useId();
  const prefersReduced = useReducedMotion();
  return (
    <fieldset>
      <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">{label}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-void/70 p-1">
        {options.map((o) => {
          const selected = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o.id)}
              className={cn(
                'relative rounded-lg px-2 py-2 font-mono text-[11px] font-medium transition-colors',
                selected ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={prefersReduced ? undefined : layoutId}
                  className="absolute inset-0 rounded-lg border border-teal/50 bg-teal/15"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              ) : null}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ForecastSandboxSection({ onSoundCue, onChimeCue }: ForecastSandboxSectionProps) {
  const prefersReduced = useReducedMotion();
  const [input, setInput] = useState<ForecastSimInput>(DEFAULT_INPUT);
  const [simulating, setSimulating] = useState(false);
  const [runCount, setRunCount] = useState(1);
  const [view, setView] = useState<'chart' | 'table'>('chart');

  const output = useMemo(() => generateForecastSimulation(input), [input]);

  // Stack a transparent P10 floor under the P10→P90 span so the band floats correctly.
  const chartRows = useMemo(
    () =>
      output.series.map((pt) => ({
        ...pt,
        p10Base: pt.p10,
        bandSpan: pt.p10 !== null && pt.p90 !== null ? Math.max(0, pt.p90 - pt.p10) : null,
      })),
    [output.series]
  );

  const update = <K extends keyof ForecastSimInput>(key: K, value: ForecastSimInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const runSimulation = () => {
    setSimulating(true);
    window.setTimeout(
      () => {
        setSimulating(false);
        setRunCount((c) => c + 1);
        onChimeCue();
      },
      prefersReduced ? 50 : 900
    );
  };

  const reset = () => {
    onSoundCue();
    setInput(DEFAULT_INPUT);
  };

  const unitsFill = ((input.baseWeeklyUnits - 80) / (3000 - 80)) * 100;
  const priceFill = ((input.priceDeltaPct + 25) / 50) * 100;
  const animate = !prefersReduced;

  return (
    <section id="sandbox" aria-labelledby="sandbox-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="aurora left-1/2 top-1/3 h-[50vh] w-[60vw] -translate-x-1/2 bg-teal/10"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="sandbox-title"
          index="03"
          eyebrow="Interactive forecast lab"
          title="Try a forecast. Watch the uncertainty."
          accent="teal"
          description="Pick a vertical, set weekly demand, test a cold-start SKU, inject an external shock or a price change — then read the calibrated P10 / P50 / P90 band and the replenishment decision it drives."
          aside={
            <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-obsidian px-4 py-2 font-mono text-xs text-slate-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-bright" />
              SIMULATION RUN #{runCount.toString().padStart(2, '0')}
            </div>
          }
        />

        <div className="glass-panel mt-14 grid gap-8 overflow-hidden rounded-[28px] p-5 sm:p-8 lg:grid-cols-12">
          {/* ---------------- Controls ---------------- */}
          <form
            className="flex flex-col gap-6 border-b border-slate-800/80 pb-8 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8"
            onSubmit={(e) => {
              e.preventDefault();
              onSoundCue();
              runSimulation();
            }}
            aria-label="Forecast simulation parameters"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
                Model inputs
              </span>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400 hover:text-white"
              >
                <RefreshCw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div>
              <label htmlFor="sim-vertical" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Industry vertical
              </label>
              <select
                id="sim-vertical"
                value={input.vertical}
                onChange={(e) => {
                  onSoundCue();
                  update('vertical', e.target.value as VerticalId);
                }}
                className="w-full rounded-xl border border-slate-700/80 bg-void/90 px-3.5 py-2.5 text-sm text-white focus:border-teal focus:outline-none"
              >
                {VERTICALS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <Segmented
              label="SKU history"
              value={input.skuType}
              onChange={(v) => {
                onSoundCue();
                update('skuType', v);
              }}
              options={[
                { id: 'mature', label: 'Mature' },
                { id: 'seasonal', label: 'Seasonal' },
                { id: 'zero-shot', label: 'Zero-shot' },
              ]}
            />

            <div>
              <div className="mb-1 flex items-center justify-between gap-3">
                <label htmlFor="sim-units" className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Base weekly demand
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    aria-label="Base weekly demand in units"
                    min={80}
                    max={3000}
                    step={20}
                    value={input.baseWeeklyUnits}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isFinite(n)) update('baseWeeklyUnits', Math.max(80, Math.min(3000, n)));
                    }}
                    className="w-20 rounded-md border border-slate-700 bg-void px-2 py-1 text-right font-mono text-xs text-white focus:border-teal focus:outline-none"
                  />
                  <span className="font-mono text-[11px] text-slate-400">u/wk</span>
                </div>
              </div>
              <input
                id="sim-units"
                type="range"
                min={80}
                max={3000}
                step={20}
                value={input.baseWeeklyUnits}
                onChange={(e) => update('baseWeeklyUnits', Number(e.target.value))}
                className="range-sanket"
                style={{ '--fill': `${unitsFill}%` } as CSSProperties}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="sim-price" className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Price change
                </label>
                <span className="font-mono text-xs font-semibold text-white">
                  {input.priceDeltaPct > 0 ? `+${input.priceDeltaPct}` : input.priceDeltaPct}%
                </span>
              </div>
              <input
                id="sim-price"
                type="range"
                min={-25}
                max={25}
                step={5}
                value={input.priceDeltaPct}
                aria-valuetext={`${input.priceDeltaPct}% price change`}
                onChange={(e) => update('priceDeltaPct', Number(e.target.value))}
                className="range-sanket"
                style={
                  {
                    '--fill': `${priceFill}%`,
                    '--range-from': '#2DD4BF',
                    '--range-to': '#FBBF24',
                  } as CSSProperties
                }
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                <span>-25% promo</span>
                <span>+25% premium</span>
              </div>
            </div>

            <div>
              <label htmlFor="sim-signal" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                External signal shock
              </label>
              <select
                id="sim-signal"
                value={input.signalShock}
                onChange={(e) => {
                  onSoundCue();
                  update('signalShock', e.target.value as ForecastSimInput['signalShock']);
                }}
                className="w-full rounded-xl border border-slate-700/80 bg-void/90 px-3.5 py-2.5 text-sm text-white focus:border-teal focus:outline-none"
              >
                <option value="none">None — nominal baseline</option>
                <option value="viral-trends">Google Trends + Reddit surge (+3.2σ)</option>
                <option value="weather-disruption">Weather transit delay / heatwave</option>
                <option value="competitor-stockout">Competitor stockout halo</option>
              </select>
            </div>

            <MagneticButton type="submit" className="mt-auto w-full" cursorTag="EXECUTE" disabled={simulating}>
              <Play className={cn('h-4 w-4 fill-current', simulating && 'animate-pulse')} />
              {simulating ? 'Calibrating quantiles…' : 'Run 5-stage ensemble'}
            </MagneticButton>
          </form>

          {/* ---------------- Output ---------------- */}
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-semibold text-white">
                  Weekly demand: 6 weeks history, 10-week P10 / P50 / P90 forecast
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {input.skuType === 'zero-shot'
                    ? 'Zero-shot mode — cold-start ramp inferred from 768-dim cohort neighbours'
                    : 'Conformal calibration across Chronos, DeepAR & LightGBM'}
                </p>
              </div>
              <div role="group" aria-label="Output view" className="inline-flex rounded-lg border border-slate-800 bg-void/70 p-0.5">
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
                      'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px]',
                      view === b.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                    )}
                  >
                    <b.icon className="h-3.5 w-3.5" />
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend — text in text tokens, identity carried by the swatch */}
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-slate-300">
              <li className="flex items-center gap-2">
                <span className="h-0 w-4 border-t-2" style={{ borderColor: C.actual }} /> Actual
              </li>
              <li className="flex items-center gap-2">
                <span className="h-0 w-4 border-t-2" style={{ borderColor: C.forecastBright }} /> P50 forecast
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-4 rounded-sm" style={{ backgroundColor: 'rgba(17,168,152,0.25)' }} /> P10–P90 band
              </li>
              <li className="flex items-center gap-2">
                <span className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: C.baseline }} /> Forecast with no price change
              </li>
            </ul>

            <div className="relative overflow-hidden rounded-2xl border border-slate-800/80" style={{ backgroundColor: C.surface }}>
              {view === 'chart' ? (
                <div className={cn('h-[320px] w-full p-3 transition-opacity duration-300 sm:h-[340px]', simulating && 'opacity-50')}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartRows} margin={{ top: 22, right: 18, left: 0, bottom: 4 }}>
                      <CartesianGrid stroke={C.grid} vertical={false} />
                      <XAxis
                        dataKey="week"
                        stroke={C.grid}
                        tickLine={false}
                        tick={{ fill: C.axis, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      />
                      <YAxis
                        stroke={C.grid}
                        tickLine={false}
                        width={52}
                        tickFormatter={(v: number) => (v >= 10000 ? `${Math.round(v / 1000)}K` : v.toLocaleString())}
                        tick={{ fill: C.axis, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      />
                      <Tooltip
                        content={<ForecastTooltip />}
                        cursor={{ stroke: 'rgba(248,250,252,0.35)', strokeWidth: 1 }}
                      />
                      <ReferenceLine
                        x="W0"
                        stroke="rgba(248,250,252,0.4)"
                        strokeDasharray="3 4"
                        label={{ value: 'TODAY', position: 'insideTopRight', fill: C.axis, fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      />
                      <Area type="monotone" dataKey="p10Base" stackId="ci" stroke="none" fill="transparent" isAnimationActive={false} activeDot={false} />
                      <Area
                        type="monotone"
                        dataKey="bandSpan"
                        stackId="ci"
                        stroke={C.forecast}
                        strokeOpacity={0.45}
                        strokeWidth={1}
                        fill={C.forecast}
                        fillOpacity={0.16}
                        isAnimationActive={animate}
                        animationDuration={700}
                        activeDot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="baselineNoPriceChange"
                        stroke={C.baseline}
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                        isAnimationActive={animate}
                        animationDuration={700}
                      />
                      <Line
                        type="monotone"
                        dataKey="actual"
                        stroke={C.actual}
                        strokeWidth={2}
                        dot={{ r: 4, fill: C.actual, stroke: C.surface, strokeWidth: 2 }}
                        isAnimationActive={animate}
                        animationDuration={700}
                      />
                      <Line
                        type="monotone"
                        dataKey="p50"
                        stroke={C.forecastBright}
                        strokeWidth={2}
                        dot={{ r: 4, fill: C.forecastBright, stroke: C.surface, strokeWidth: 2 }}
                        activeDot={{ r: 6, stroke: C.surface, strokeWidth: 2 }}
                        isAnimationActive={animate}
                        animationDuration={700}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="max-h-[340px] overflow-auto" data-lenis-prevent>
                  <table className="w-full text-left font-mono text-xs">
                    <caption className="sr-only">Simulated weekly demand: actuals and P10, P50, P90 forecast</caption>
                    <thead className="sticky top-0 bg-obsidian text-[10px] uppercase tracking-[0.14em] text-slate-400">
                      <tr>
                        <th scope="col" className="px-4 py-2.5">Week</th>
                        <th scope="col" className="px-4 py-2.5 text-right">Actual</th>
                        <th scope="col" className="px-4 py-2.5 text-right">P10</th>
                        <th scope="col" className="px-4 py-2.5 text-right">P50</th>
                        <th scope="col" className="px-4 py-2.5 text-right">P90</th>
                        <th scope="col" className="px-4 py-2.5 text-right">No price chg.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-200">
                      {output.series.map((r) => (
                        <tr key={r.week}>
                          <th scope="row" className="px-4 py-2 font-normal text-slate-400">{r.week}</th>
                          {[r.actual, r.p10, r.p50, r.p90, r.baselineNoPriceChange].map((v, i) => (
                            <td key={i} className="tabular-nums px-4 py-2 text-right">
                              {v === null ? '—' : v.toLocaleString()}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Run sweep */}
              <AnimatePresence>
                {simulating && !prefersReduced ? (
                  <motion.div
                    key="sweep"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-teal/25 to-transparent"
                    initial={{ left: '-35%' }}
                    animate={{ left: '105%' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
                  />
                ) : null}
              </AnimatePresence>

              <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[10px] text-slate-400">
                Simulated data · illustrative model output
              </span>
            </div>

            {/* Decision outputs */}
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { k: 'Safety stock', sub: 'P90 buffer units', node: <AnimatedCounter value={output.safetyStockUnits} /> },
                { k: 'Optimal EOQ', sub: 'units per order', node: <AnimatedCounter value={output.eoqUnits} /> },
                { k: 'Price elasticity', sub: 'Double-ML ε', node: <AnimatedCounter value={output.elasticityCoeff} decimals={2} /> },
                {
                  k: 'Conformal coverage',
                  sub: `est. wMAPE ${output.mapeEstimate}%`,
                  node: <AnimatedCounter value={output.conformalCoverage} decimals={1} suffix="%" />,
                },
              ].map((o) => (
                <div key={o.k} className="flex flex-col-reverse rounded-2xl border border-slate-800/90 bg-void/70 p-4">
                  <dt className="mt-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">{o.k}</span>
                    <span className="block font-mono text-[10px] text-slate-400">{o.sub}</span>
                  </dt>
                  <dd className="font-heading text-2xl font-semibold text-white">{o.node}</dd>
                </div>
              ))}
            </dl>

            <div className="flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/[0.06] px-4 py-3.5" aria-live="polite">
              <Zap className="mt-0.5 h-4 w-4 shrink-0 text-teal-bright" />
              <p className="font-mono text-xs leading-relaxed text-slate-200">
                <span className="font-semibold text-teal-bright">RL DIRECTIVE · </span>
                {output.actionDirective}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
