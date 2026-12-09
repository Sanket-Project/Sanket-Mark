import { type KeyboardEvent, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Cpu, Factory, Leaf, Pill, Shirt, ShieldCheck } from 'lucide-react';
import { VERTICALS, type VerticalConfig, type VerticalId } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const VERTICAL_ICONS: Record<VerticalId, typeof Shirt> = {
  apparel: Shirt,
  electronics: Cpu,
  pharma: Pill,
  agriculture: Leaf,
  hardware: Factory,
};

function VerticalMiniChart({ vertical }: { vertical: VerticalConfig }) {
  if (vertical.chartType === 'coldchain') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={vertical.chartData} margin={{ top: 14, right: 14, left: -12, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
          <YAxis domain={[0, 10]} tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0A0F18',
              borderColor: 'rgba(20,184,166,0.4)',
              borderRadius: '12px',
              fontSize: '12px',
              fontFamily: 'JetBrains Mono',
            }}
          />
          <ReferenceLine
            y={8}
            stroke="#F59E0B"
            strokeDasharray="4 4"
            label={{ value: '8.0°C MAX', fill: '#FBBF24', fontSize: 10, position: 'insideTopRight' }}
          />
          <ReferenceLine
            y={2}
            stroke="#3B82F6"
            strokeDasharray="4 4"
            label={{ value: '2.0°C MIN', fill: '#60A5FA', fontSize: 10, position: 'insideBottomRight' }}
          />
          <Line
            type="monotone"
            dataKey="primary"
            name={vertical.primaryLabel}
            stroke="#14B8A6"
            strokeWidth={2.8}
            dot={{ r: 3.5, fill: '#2DD4BF' }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="secondary"
            name={vertical.secondaryLabel}
            stroke="#F59E0B"
            strokeWidth={1.8}
            strokeDasharray="4 3"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (vertical.chartType === 'echelon') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={vertical.chartData} margin={{ top: 14, right: 14, left: -12, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
          <YAxis tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0A0F18',
              borderColor: 'rgba(59,130,246,0.4)',
              borderRadius: '12px',
              fontSize: '12px',
              fontFamily: 'JetBrains Mono',
            }}
          />
          <Bar
            dataKey="primary"
            name={vertical.primaryLabel}
            fill={vertical.accentHex}
            radius={[6, 6, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="secondary"
            name={vertical.secondaryLabel}
            fill={vertical.secondaryHex}
            fillOpacity={0.75}
            radius={[6, 6, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={vertical.chartData} margin={{ top: 14, right: 14, left: -12, bottom: 4 }}>
        <defs>
          <linearGradient id={`vert-grad-${vertical.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={vertical.accentHex} stopOpacity={0.42} />
            <stop offset="95%" stopColor={vertical.accentHex} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
        <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#0A0F18',
            borderColor: 'rgba(148,163,184,0.35)',
            borderRadius: '12px',
            fontSize: '12px',
            fontFamily: 'JetBrains Mono',
          }}
        />
        <Area
          type="monotone"
          dataKey="primary"
          name={vertical.primaryLabel}
          stroke={vertical.accentHex}
          strokeWidth={2.6}
          fill={`url(#vert-grad-${vertical.id})`}
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="secondary"
          name={vertical.secondaryLabel}
          stroke={vertical.secondaryHex}
          strokeWidth={2}
          strokeDasharray="4 4"
          fill="transparent"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function VerticalsSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<VerticalId>('apparel');

  const activeVertical = VERTICALS.find((v) => v.id === activeId) ?? VERTICALS[0];

  const handleSelect = (id: VerticalId) => {
    onSoundCue();
    setActiveId(id);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = VERTICALS[(index + 1) % VERTICALS.length];
      handleSelect(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = VERTICALS[(index - 1 + VERTICALS.length) % VERTICALS.length];
      handleSelect(prev.id);
    }
  };

  return (
    <section id="verticals" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric-bright">
            04 // FIVE INDUSTRY VERTICALS
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Domain-Native Models. Not Generic Spreadsheets.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Every industry carries distinct physics—from seasonal fashion curves to 21 CFR Part 11
            pharma cold-chains. Switch verticals below to inspect SANKET’s tailored telemetry.
          </p>
        </div>

        {/* Accessible Vertical Tablist */}
        <div
          role="tablist"
          aria-label="SANKET Industry Verticals"
          className="mt-10 flex flex-wrap gap-2.5"
        >
          {VERTICALS.map((v, idx) => {
            const Icon = VERTICAL_ICONS[v.id];
            const selected = v.id === activeId;
            return (
              <button
                key={v.id}
                role="tab"
                id={`tab-${v.id}`}
                aria-selected={selected}
                aria-controls={`panel-${v.id}`}
                tabIndex={selected ? 0 : -1}
                type="button"
                onClick={() => handleSelect(v.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={cn(
                  'relative inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all',
                  selected
                    ? 'border-white/25 bg-slate-800/90 text-white shadow-lg'
                    : 'border-slate-800 bg-obsidian/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                )}
              >
                {selected && !prefersReduced ? (
                  <motion.span
                    layoutId="vertical-active-pill"
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-electric/20 via-teal/15 to-transparent"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                ) : null}
                <Icon className="h-4 w-4" style={{ color: selected ? v.accentHex : undefined }} />
                <span>{v.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Vertical Detail Panel */}
        <div
          role="tabpanel"
          id={`panel-${activeVertical.id}`}
          aria-labelledby={`tab-${activeVertical.id}`}
          className="glass-panel mt-6 overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Copy & KPIs */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <span
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider',
                    activeVertical.accentBadge
                  )}
                >
                  {activeVertical.name}
                </span>
                <h3 className="mt-4 font-heading text-2xl font-bold text-white sm:text-3xl">
                  {activeVertical.tagline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {activeVertical.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {activeVertical.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-slate-800/90 bg-void/75 p-3"
                  >
                    <div
                      className="font-heading text-xl font-bold tabular-nums sm:text-2xl"
                      style={{ color: activeVertical.accentHex }}
                    >
                      {kpi.value}
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-slate-200">{kpi.label}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">{kpi.delta}</div>
                  </div>
                ))}
              </div>

              <ul className="space-y-2.5">
                {activeVertical.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <span
                      className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${activeVertical.accentHex}24` }}
                    >
                      <Check className="h-2.5 w-2.5" style={{ color: activeVertical.accentHex }} />
                    </span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Tailored Visualization */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              <div className="rounded-2xl border border-slate-800/90 bg-void/75 p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-200">
                    {activeVertical.chartTitle}
                  </span>
                  <div className="flex items-center gap-4 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeVertical.accentHex }}
                      />
                      {activeVertical.primaryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeVertical.secondaryHex }}
                      />
                      {activeVertical.secondaryLabel}
                    </span>
                  </div>
                </div>
                <div className="h-[270px] w-full sm:h-[310px]">
                  <VerticalMiniChart vertical={activeVertical} />
                </div>
              </div>

              {activeVertical.auditNote ? (
                <div className="flex items-center gap-3 rounded-xl border border-teal/35 bg-teal/10 px-4 py-3 font-mono text-xs text-teal-bright">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>{activeVertical.auditNote}</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-void/60 px-4 py-3 font-mono text-[11px] text-slate-400">
                  <span>RLS SCHEMA ISOLATED • WEBSOCKET INGESTION ACTIVE</span>
                  <span style={{ color: activeVertical.accentHex }}>
                    ENSEMBLE READY ({activeVertical.shortLabel.toUpperCase()})
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
