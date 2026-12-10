import { motion } from 'framer-motion';
import { DRAW_VARIANTS } from '@/utils/motion';
import { Lock } from 'lucide-react';
import type { BentoFeature } from '@/data/sanketData';

/**
 * Six lightweight, decorative micro-visuals for the bento grid. Pure SVG/CSS +
 * framer-motion (transform/opacity/pathLength) — no canvas, no chart library.
 * All are aria-hidden: the card copy carries the meaning.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const draw = (delay = 0, duration = 1.6) => ({
  initial: 'hidden',
  whileInView: 'shown',
  variants: DRAW_VARIANTS,
  viewport: { once: true, amount: 0.4 },
  transition: { pathLength: { duration, ease: EASE, delay }, opacity: { duration: 0.3, delay } },
});

function EnsembleVisual() {
  const streams = [
    { d: 'M0 40 C60 20, 90 70, 150 60 S230 90, 260 110', c: '#60A5FA', label: 'CHRONOS', y: 34 },
    { d: 'M0 110 C50 120, 110 90, 160 105 S220 112, 260 110', c: '#2DD4BF', label: 'DEEPAR', y: 104 },
    { d: 'M0 180 C70 190, 100 140, 160 150 S225 120, 260 110', c: '#FBBF24', label: 'LIGHTGBM', y: 174 },
  ];
  return (
    <svg viewBox="0 0 560 220" className="h-full w-full" fill="none">
      {streams.map((s, i) => (
        <g key={s.label}>
          <text x="4" y={s.y - 10} fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono" letterSpacing="2">
            {s.label}
          </text>
          <motion.path d={s.d} stroke={s.c} strokeWidth="2" strokeLinecap="round" {...draw(i * 0.15)} />
          <path d={s.d} stroke={s.c} strokeOpacity="0.9" strokeWidth="2" strokeDasharray="2 14" className="flow-dash" />
        </g>
      ))}
      {/* Meta-stacker node */}
      <motion.circle
        cx="262"
        cy="110"
        r="14"
        fill="#04060A"
        stroke="#F8FAFC"
        strokeWidth="1.5"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
      />
      <circle cx="262" cy="110" r="4" fill="#2DD4BF" />
      {/* Calibrated output band */}
      <motion.path
        d="M276 110 C340 96, 400 70, 460 78 S530 60, 556 56 L556 150 C530 146, 500 150, 460 142 S340 124, 276 110 Z"
        fill="url(#ens-band)"
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay: 1.1 }}
      />
      <motion.path
        d="M276 110 C340 108, 400 104, 460 110 S530 102, 556 103"
        stroke="#2DD4BF"
        strokeWidth="2"
        {...draw(1.2, 1.2)}
      />
      <text x="470" y="46" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">P90</text>
      <text x="470" y="170" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">P10</text>
      <defs>
        <linearGradient id="ens-band" x1="276" y1="0" x2="556" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#11A898" stopOpacity="0.05" />
          <stop offset="1" stopColor="#11A898" stopOpacity="0.28" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function VectorsVisual() {
  const cohort = Array.from({ length: 34 }, (_, i) => {
    const a = i * 2.399;
    const r = 18 + (i % 9) * 9 + (i % 4) * 3;
    return { x: 200 + Math.cos(a) * r * 1.9, y: 80 + Math.sin(a) * r * 0.85, near: i % 5 === 0 };
  });
  return (
    <svg viewBox="0 0 400 160" className="h-full w-full" fill="none">
      {cohort.map((p, i) =>
        p.near ? (
          <motion.line
            key={`l-${i}`}
            x1="200"
            y1="80"
            x2={p.x}
            y2={p.y}
            stroke="#2DD4BF"
            strokeOpacity="0.45"
            strokeWidth="1"
            {...draw(0.4 + i * 0.03, 0.8)}
          />
        ) : null
      )}
      {cohort.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.near ? 3.2 : 2}
          fill={p.near ? '#2DD4BF' : '#475569'}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.015 }}
        />
      ))}
      <circle cx="200" cy="80" r="16" stroke="#FBBF24" strokeOpacity="0.5" className="animate-pulse-ring origin-center [transform-box:fill-box]" />
      <circle cx="200" cy="80" r="6" fill="#FBBF24" />
      <text x="214" y="70" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono">NEW SKU · 0 sales</text>
    </svg>
  );
}

function RadarVisual() {
  const blips = [
    { x: 64, y: 42, l: 'WX' },
    { x: 118, y: 70, l: 'TR' },
    { x: 46, y: 104, l: 'RD' },
    { x: 104, y: 118, l: 'FDA' },
  ];
  return (
    <div className="relative mx-auto aspect-square h-full max-h-[160px]">
      <div className="absolute inset-0 rounded-full border border-amber/25" />
      <div className="absolute inset-[18%] rounded-full border border-amber/15" />
      <div className="absolute inset-[36%] rounded-full border border-amber/10" />
      <div
        className="absolute inset-0 animate-radar-sweep rounded-full"
        style={{ background: 'conic-gradient(from 0deg, rgba(251,191,36,0.35), transparent 22%, transparent)' }}
      />
      <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full">
        {blips.map((b, i) => (
          <g key={b.l}>
            <circle cx={b.x} cy={b.y} r="3" fill="#FBBF24" className="blip" style={{ animationDelay: `${i * 0.6}s` }} />
            <text x={b.x + 6} y={b.y + 3} fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono">
              {b.l}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function TenantsVisual() {
  const rows = [
    { tenant: 'org_89f', you: true },
    { tenant: 'org_2c1', you: false },
    { tenant: 'org_89f', you: true },
    { tenant: 'org_d74', you: false },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 font-mono text-[10px]">
      {rows.map((r, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 }}
          className={
            r.you
              ? 'flex items-center justify-between rounded-md border border-electric/40 bg-electric/10 px-2.5 py-1.5 text-electric-bright'
              : 'flex items-center justify-between rounded-md border border-slate-800 bg-[repeating-linear-gradient(135deg,rgba(148,163,184,0.08)_0_4px,transparent_4px_8px)] px-2.5 py-1.5 text-slate-500'
          }
        >
          <span>{r.you ? r.tenant : '•••••••'}</span>
          {r.you ? <span>visible</span> : <Lock className="h-3 w-3" />}
        </motion.div>
      ))}
    </div>
  );
}

function SawtoothVisual() {
  // EOQ inventory sawtooth: drawdown then instant replenishment, above a safety-stock floor.
  const d =
    'M0 30 L90 120 L90 30 L170 112 L170 36 L260 126 L260 30 L340 116 L340 34 L430 124 L430 30 L520 118';
  return (
    <svg viewBox="0 0 520 160" className="h-full w-full" fill="none">
      <line x1="0" y1="132" x2="520" y2="132" stroke="#D97706" strokeDasharray="4 6" strokeOpacity="0.8" />
      <text x="4" y="150" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">SAFETY STOCK</text>
      <line x1="0" y1="96" x2="520" y2="96" stroke="#64748B" strokeOpacity="0.5" />
      <text x="430" y="90" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">REORDER PT</text>
      <motion.path d={d} stroke="#2DD4BF" strokeWidth="2" strokeLinejoin="round" {...draw(0, 2.2)} />
      {[90, 170, 260, 340, 430].map((x, i) => (
        <motion.g
          key={x}
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 + i * 0.3 }}
        >
          <circle cx={x} cy="30" r="3.5" fill="#F8FAFC" />
          <text x={x - 10} y="18" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">PO</text>
        </motion.g>
      ))}
    </svg>
  );
}

function LedgerVisual() {
  const blocks = ['0x9f4a', '0x3be1', '0x77c0', '0x82c1'];
  return (
    <div className="flex h-full items-center gap-2 overflow-hidden">
      {blocks.map((h, i) => (
        <motion.div
          key={h}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE, delay: i * 0.18 }}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <div className="min-w-0 flex-1 rounded-lg border border-teal/30 bg-teal/5 p-2 font-mono text-[9px] leading-tight">
            <div className="text-slate-400">BLOCK {i + 1}</div>
            <div className="truncate text-teal-bright">{h}…</div>
            <div className="mt-1 text-slate-300">✓ signed</div>
          </div>
          {i < blocks.length - 1 ? <span className="h-px w-3 shrink-0 bg-teal/50" /> : null}
        </motion.div>
      ))}
    </div>
  );
}

export function BentoVisual({ kind }: { kind: BentoFeature['visual'] }) {
  switch (kind) {
    case 'ensemble':
      return <EnsembleVisual />;
    case 'vectors':
      return <VectorsVisual />;
    case 'radar':
      return <RadarVisual />;
    case 'tenants':
      return <TenantsVisual />;
    case 'sawtooth':
      return <SawtoothVisual />;
    case 'ledger':
      return <LedgerVisual />;
    default:
      return null;
  }
}
