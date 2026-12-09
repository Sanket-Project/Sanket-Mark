import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Play, RefreshCw, Sparkles, SlidersHorizontal, Zap } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import {
  generateForecastSimulation,
  type ForecastSimInput,
  type VerticalId,
  VERTICALS,
} from '@/data/sanketData';
import { cn } from '@/utils/cn';

interface ForecastSandboxSectionProps {
  onSoundCue: () => void;
  onChimeCue: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      week: string;
      actual: number | null;
      p10: number | null;
      p50: number | null;
      p90: number | null;
      baselineNoPriceChange: number | null;
    };
  }>;
  label?: string;
}

function ForecastChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const pt = payload[0].payload;
  return (
    <div className="glass-panel rounded-xl px-3.5 py-2.5 font-mono text-xs shadow-xl">
      <div className="mb-1.5 font-semibold text-white">{label}</div>
      {pt.actual !== null ? (
        <div className="flex items-center justify-between gap-4 text-slate-300">
          <span>Historical Actual:</span>
          <span className="font-semibold text-white">{pt.actual.toLocaleString()} u</span>
        </div>
      ) : null}
      {pt.p50 !== null ? (
        <>
          <div className="flex items-center justify-between gap-4 text-teal-bright">
            <span>P50 Forecast:</span>
            <span className="font-semibold">{pt.p50.toLocaleString()} u</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-electric-bright">
            <span>P10–P90 Band:</span>
            <span>
              {pt.p10?.toLocaleString()} – {pt.p90?.toLocaleString()} u
            </span>
          </div>
          {pt.baselineNoPriceChange !== null ? (
            <div className="mt-1 flex items-center justify-between gap-4 border-t border-slate-800 pt-1 text-amber-bright">
              <span>Unadjusted Baseline:</span>
              <span>{pt.baselineNoPriceChange.toLocaleString()} u</span>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function ForecastSandboxSection({ onSoundCue, onChimeCue }: ForecastSandboxSectionProps) {
  const [input, setInput] = useState<ForecastSimInput>({
    vertical: 'apparel',
    skuType: 'seasonal',
    baseWeeklyUnits: 680,
    priceDeltaPct: -10,
    signalShock: 'viral-trends',
  });
  const [simulating, setSimulating] = useState(false);
  const [runCount, setRunCount] = useState(1);

  const output = useMemo(() => generateForecastSimulation(input), [input]);

  // Build stacked band coordinates so P10->P90 area renders cleanly without filling to 0
  const chartRows = useMemo(
    () =>
      output.series.map((pt) => ({
        ...pt,
        p10Base: pt.p10,
        p90Span: pt.p10 !== null && pt.p90 !== null ? Math.max(0, pt.p90 - pt.p10) : null,
      })),
    [output.series]
  );

  const runSimulationBurst = () => {
    onSoundCue();
    setSimulating(true);
    window.setTimeout(() => {
      setSimulating(false);
      setRunCount((c) => c + 1);
      onChimeCue();
    }, 360);
  };

  const resetDefaults = () => {
    onSoundCue();
    setInput({
      vertical: 'apparel',
      skuType: 'seasonal',
      baseWeeklyUnits: 680,
      priceDeltaPct: -10,
      signalShock: 'viral-trends',
    });
  };

  return (
    <section id="sandbox" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-teal-bright">
              03 // INTERACTIVE FORECAST LAB
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Try a 5-Stage Ensemble Forecast.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Adjust base demand, test a zero-shot cold-start SKU, inject a live external shock, or
              simulate a causal price change to inspect calibrated P10/P50/P90 intervals and EOQ
              replenishment.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-obsidian px-3.5 py-1.5 font-mono text-xs text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-teal-bright" />
            SIMULATION RUN #{runCount.toString().padStart(2, '0')}
          </div>
        </div>

        <div className="glass-panel mt-10 grid gap-6 rounded-3xl p-5 sm:p-8 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="flex flex-col justify-between gap-6 border-b border-slate-800/80 pb-6 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-7">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-electric-bright" />
                  Model Parameters
                </span>
                <button
                  type="button"
                  onClick={resetDefaults}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-white"
                >
                  <RefreshCw className="h-3 w-3" />
                  Reset
                </button>
              </div>

              {/* Vertical Selector */}
              <div>
                <label
                  htmlFor="sim-vertical"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-400"
                >
                  Industry Vertical
                </label>
                <select
                  id="sim-vertical"
                  value={input.vertical}
                  onChange={(e) => {
                    onSoundCue();
                    setInput((prev) => ({ ...prev, vertical: e.target.value as VerticalId }));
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

              {/* SKU Regime */}
              <div>
                <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  SKU History Regime
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'mature', label: 'Mature' },
                      { id: 'seasonal', label: 'Seasonal' },
                      { id: 'zero-shot', label: 'Zero-Shot' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSoundCue();
                        setInput((prev) => ({ ...prev, skuType: item.id }));
                      }}
                      className={cn(
                        'rounded-lg border px-2 py-2 font-mono text-[11px] font-medium transition-colors',
                        input.skuType === item.id
                          ? 'border-teal/60 bg-teal/15 text-teal-bright'
                          : 'border-slate-800 bg-void/70 text-slate-400 hover:text-slate-200'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Base Weekly Demand Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <label htmlFor="sim-units" className="uppercase tracking-wider text-slate-400">
                    Base Weekly Demand
                  </label>
                  <span className="font-semibold text-white tabular-nums">
                    {input.baseWeeklyUnits.toLocaleString()} units/wk
                  </span>
                </div>
                <input
                  id="sim-units"
                  type="range"
                  min={80}
                  max={3000}
                  step={20}
                  value={input.baseWeeklyUnits}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, baseWeeklyUnits: Number(e.target.value) }))
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-electric"
                />
              </div>

              {/* Price Delta / Causal Elasticity Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <label htmlFor="sim-price" className="uppercase tracking-wider text-slate-400">
                    Causal Price Change
                  </label>
                  <span
                    className={cn(
                      'font-semibold tabular-nums',
                      input.priceDeltaPct < 0
                        ? 'text-teal-bright'
                        : input.priceDeltaPct > 0
                          ? 'text-amber-bright'
                          : 'text-slate-200'
                    )}
                  >
                    {input.priceDeltaPct > 0 ? `+${input.priceDeltaPct}%` : `${input.priceDeltaPct}%`}
                  </span>
                </div>
                <input
                  id="sim-price"
                  type="range"
                  min={-25}
                  max={25}
                  step={5}
                  value={input.priceDeltaPct}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, priceDeltaPct: Number(e.target.value) }))
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-teal"
                />
              </div>

              {/* External Signal Injection */}
              <div>
                <label
                  htmlFor="sim-signal"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-400"
                >
                  External WebSocket Signal
                </label>
                <select
                  id="sim-signal"
                  value={input.signalShock}
                  onChange={(e) => {
                    onSoundCue();
                    setInput((prev) => ({
                      ...prev,
                      signalShock: e.target.value as ForecastSimInput['signalShock'],
                    }));
                  }}
                  className="w-full rounded-xl border border-slate-700/80 bg-void/90 px-3.5 py-2.5 text-sm text-white focus:border-teal focus:outline-none"
                >
                  <option value="none">Nominal Baseline (No Anomaly)</option>
                  <option value="viral-trends">Google Trends + Reddit Surge (+3.2σ)</option>
                  <option value="weather-disruption">Weather Transit Delay / Heatwave</option>
                  <option value="competitor-stockout">Competitor Stockout Halo</option>
                </select>
              </div>
            </div>

            <MagneticButton
              type="button"
              onClick={runSimulationBurst}
              className="w-full"
              cursorTag="EXECUTE"
            >
              <Play className={cn('h-4 w-4', simulating && 'animate-spin')} />
              {simulating ? 'Calibrating Conformal Quantiles...' : 'Run 5-Stage Ensemble'}
            </MagneticButton>
          </div>

          {/* Live Recharts Visualization & Outputs */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-bold text-white">
                  10-Week Probabilistic Forecast (P10 / P50 / P90)
                </h3>
                <p className="font-mono text-xs text-slate-400">
                  {input.skuType === 'zero-shot'
                    ? 'Zero-Shot Mode: Cold-start ramp inferred via 768-dim vector neighbors'
                    : 'Conformal calibration active across Chronos, DeepAR & LightGBM'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-slate-300" /> Actuals
                </span>
                <span className="inline-flex items-center gap-1.5 text-teal-bright">
                  <span className="h-2 w-2 rounded-full bg-teal-bright" /> P50 Forecast
                </span>
                <span className="inline-flex items-center gap-1.5 text-electric-bright">
                  <span className="h-2.5 w-3 rounded-sm bg-electric/35 border border-electric/60" />{' '}
                  P10–P90 Band
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-bright">
                  <span className="h-0.5 w-3 bg-amber-bright" /> Unadjusted
                </span>
              </div>
            </div>

            {/* Chart Canvas */}
            <div
              className={cn(
                'h-[290px] w-full rounded-2xl border border-slate-800/80 bg-void/70 p-3 transition-opacity duration-200 sm:h-[320px]',
                simulating && 'opacity-55'
              )}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartRows} margin={{ top: 14, right: 16, left: -6, bottom: 4 }}>
                  <defs>
                    <linearGradient id="p90BandFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.08} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 4" stroke="rgba(148,163,184,0.12)" />
                  <XAxis
                    dataKey="week"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip content={<ForecastChartTooltip />} />
                  {/* Transparent stack floor for P10 */}
                  <Area
                    type="monotone"
                    dataKey="p10Base"
                    stackId="ci"
                    stroke="none"
                    fill="transparent"
                    isAnimationActive={false}
                  />
                  {/* Shaded band span from P10 to P90 */}
                  <Area
                    type="monotone"
                    dataKey="p90Span"
                    stackId="ci"
                    stroke="#3B82F6"
                    strokeOpacity={0.45}
                    strokeWidth={1}
                    fill="url(#p90BandFill)"
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#E2E8F0"
                    strokeWidth={2.4}
                    dot={{ r: 3, fill: '#E2E8F0' }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="baselineNoPriceChange"
                    stroke="#F59E0B"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="p50"
                    stroke="#2DD4BF"
                    strokeWidth={2.8}
                    dot={{ r: 3.5, fill: '#2DD4BF' }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Calculated Supply Chain Outputs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800/90 bg-void/75 p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Safety Stock
                </div>
                <div className="mt-1 font-heading text-xl font-bold text-white tabular-nums">
                  {output.safetyStockUnits.toLocaleString()}
                </div>
                <div className="font-mono text-[10px] text-teal-bright">P90 Buffer Units</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-void/75 p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Optimal EOQ
                </div>
                <div className="mt-1 font-heading text-xl font-bold text-electric-bright tabular-nums">
                  {output.eoqUnits.toLocaleString()}
                </div>
                <div className="font-mono text-[10px] text-slate-400">Batch Replenish</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-void/75 p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Price Elasticity
                </div>
                <div className="mt-1 font-heading text-xl font-bold text-amber-bright tabular-nums">
                  ε = {output.elasticityCoeff}
                </div>
                <div className="font-mono text-[10px] text-slate-400">Double-ML CATE</div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-void/75 p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Conformal Cov.
                </div>
                <div className="mt-1 font-heading text-xl font-bold text-teal-bright tabular-nums">
                  {output.conformalCoverage}%
                </div>
                <div className="font-mono text-[10px] text-slate-400">Est. wMAPE {output.mapeEstimate}%</div>
              </div>
            </div>

            {/* Actionable Directive Banner */}
            <div className="flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/5 px-4 py-3">
              <Zap className="mt-0.5 h-4 w-4 shrink-0 text-teal-bright" />
              <p className="font-mono text-xs leading-relaxed text-slate-200">
                <span className="font-semibold text-teal-bright">RL DIRECTIVE: </span>
                {output.actionDirective}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
