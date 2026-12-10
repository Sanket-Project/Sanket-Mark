import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DRAW_VARIANTS } from '@/utils/motion';
import type { VerticalConfig } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE = [0.16, 1, 0.3, 1] as const;
const SURFACE = '#070B12';
const GRID = 'rgba(148,163,184,0.10)';
const AXIS_TEXT = '#94A3B8';

function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Catmull-Rom → cubic Bézier for a smooth line through points. */
function smoothPath(pts: Array<[number, number]>) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function niceMax(v: number) {
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

function fmt(v: number, unit: string) {
  const s = unit === '°C' ? v.toFixed(1) : Math.round(v).toLocaleString();
  return `${s}${unit === '°C' ? ' °C' : unit}`;
}

/**
 * Bespoke per-vertical chart (one y-axis, solid hairline grid, 2px lines, ≤24px bars
 * with 4px rounded caps, 10% interval wash). Crosshair + tooltip on hover, the same
 * readout via ←/→ keys when focused, and the parent offers a table view.
 */
export function SignatureChart({ vertical }: { vertical: VerticalConfig }) {
  const prefersReduced = useReducedMotion();
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const height = 300;
  const m = { top: 24, right: 20, bottom: 30, left: 52 };
  const data = vertical.chartData;
  const unit = vertical.unitSuffix.trim() === '°C' ? '°C' : vertical.unitSuffix;
  const isCold = vertical.chartType === 'coldchain';
  const isBars = vertical.chartType === 'harvest' || vertical.chartType === 'echelon';

  const geo = useMemo(() => {
    const innerW = Math.max(0, width - m.left - m.right);
    const innerH = height - m.top - m.bottom;
    const maxV = isCold ? 10 : niceMax(Math.max(...data.map((d) => Math.max(d.upper ?? d.primary, d.secondary))) * 1.05);
    const ticks = isCold ? [0, 2, 4, 6, 8, 10] : [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxV);
    const slot = innerW / data.length;
    const x = (i: number) => m.left + slot * i + slot / 2;
    const y = (v: number) => m.top + innerH - (v / maxV) * innerH;
    return { innerW, innerH, maxV, ticks, slot, x, y };
  }, [width, data, isCold, m.left, m.right, m.top, m.bottom]);

  const primaryPts = data.map((d, i) => [geo.x(i), geo.y(d.primary)] as [number, number]);
  const secondaryPts = data.map((d, i) => [geo.x(i), geo.y(d.secondary)] as [number, number]);
  const bandPath =
    data.every((d) => d.lower !== undefined && d.upper !== undefined) && !isBars && !isCold
      ? `${smoothPath(data.map((d, i) => [geo.x(i), geo.y(d.upper!)] as [number, number]))} L${geo.x(data.length - 1)},${geo.y(
          data[data.length - 1].lower!
        )} ${smoothPath(
          data
            .map((d, i) => [geo.x(i), geo.y(d.lower!)] as [number, number])
            .reverse()
        ).replace(/^M/, 'L')} Z`
      : '';

  const barW = Math.min(24, geo.slot * 0.42);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActive((a) => (a === null ? 0 : Math.min(data.length - 1, a + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActive((a) => (a === null ? data.length - 1 : Math.max(0, a - 1)));
    } else if (e.key === 'Escape') {
      setActive(null);
    }
  };

  const drawProps = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: 'hidden',
          animate: 'shown',
          variants: DRAW_VARIANTS,
          transition: { pathLength: { duration: 1.4, ease: EASE, delay }, opacity: { duration: 0.2, delay } },
        };

  const activePoint = active !== null ? data[active] : null;

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="group"
      aria-label={`${vertical.chartTitle}. Use left and right arrow keys to read values.`}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
      onPointerLeave={() => setActive(null)}
      className="relative w-full rounded-2xl focus-visible:outline-offset-4"
      style={{ height }}
    >
      {width > 0 ? (
        <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
          {/* Grid + y ticks */}
          {geo.ticks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={width - m.right} y1={geo.y(t)} y2={geo.y(t)} stroke={GRID} />
              <text x={m.left - 10} y={geo.y(t) + 4} textAnchor="end" fill={AXIS_TEXT} fontSize="11" fontFamily="JetBrains Mono">
                {isCold ? t : t >= 10000 ? `${Math.round(t / 1000)}K` : Math.round(t).toLocaleString()}
              </text>
            </g>
          ))}

          {/* Cold-chain GxP corridor + thresholds */}
          {isCold ? (
            <>
              <rect x={m.left} y={geo.y(8)} width={geo.innerW} height={geo.y(2) - geo.y(8)} fill={vertical.accentHex} fillOpacity={0.07} />
              {[8, 2].map((t) => (
                <g key={t}>
                  <line x1={m.left} x2={width - m.right} y1={geo.y(t)} y2={geo.y(t)} stroke={t === 8 ? '#D97706' : '#64748B'} strokeDasharray="4 5" />
                  <text x={width - m.right} y={geo.y(t) - 6} textAnchor="end" fill={AXIS_TEXT} fontSize="10" fontFamily="JetBrains Mono">
                    {t === 8 ? '8.0 °C MAX' : '2.0 °C MIN'}
                  </text>
                </g>
              ))}
            </>
          ) : null}

          {/* Interval wash for the primary series */}
          {bandPath ? (
            <motion.path
              key={`band-${vertical.id}`}
              d={bandPath}
              fill={vertical.accentHex}
              fillOpacity={0.1}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          ) : null}

          {/* Bars (harvest, echelon) — ≤24px, 4px rounded data-end, square at baseline */}
          {isBars
            ? data.map((d, i) => {
                const x0 = geo.x(i) - barW / 2;
                const y0 = geo.y(d.primary);
                const h = geo.y(0) - y0;
                const r = Math.min(4, h);
                const path = `M${x0},${geo.y(0)} L${x0},${y0 + r} Q${x0},${y0} ${x0 + r},${y0} L${x0 + barW - r},${y0} Q${x0 + barW},${y0} ${x0 + barW},${y0 + r} L${x0 + barW},${geo.y(0)} Z`;
                return (
                  <motion.path
                    key={`${vertical.id}-bar-${i}`}
                    d={path}
                    fill={vertical.accentHex}
                    fillOpacity={active === null || active === i ? 1 : 0.45}
                    style={{ transformOrigin: `${geo.x(i)}px ${geo.y(0)}px` }}
                    initial={prefersReduced ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.05 }}
                  />
                );
              })
            : null}

          {/* Secondary (comparison) series — neutral dashed line */}
          <motion.path
            key={`sec-${vertical.id}`}
            d={vertical.chartType === 'echelon' ? `M${secondaryPts.map((p) => p.join(',')).join(' L')}` : smoothPath(secondaryPts)}
            stroke={vertical.secondaryHex}
            strokeWidth={2}
            strokeDasharray="5 5"
            fill="none"
            {...drawProps(0.2)}
          />

          {/* Primary line */}
          {!isBars ? (
            <motion.path
              key={`pri-${vertical.id}`}
              d={smoothPath(primaryPts)}
              stroke={vertical.accentHex}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              {...drawProps(0)}
            />
          ) : null}

          {/* End-point marker + direct label on the primary series */}
          {!isBars ? (
            <g>
              <circle cx={primaryPts[primaryPts.length - 1][0]} cy={primaryPts[primaryPts.length - 1][1]} r={6} fill={SURFACE} />
              <circle cx={primaryPts[primaryPts.length - 1][0]} cy={primaryPts[primaryPts.length - 1][1]} r={4} fill={vertical.accentHex} />
            </g>
          ) : null}

          {/* Pharma: peak annotation */}
          {isCold ? (
            <g>
              <circle cx={geo.x(4)} cy={geo.y(data[4].primary)} r={6} fill={SURFACE} />
              <circle cx={geo.x(4)} cy={geo.y(data[4].primary)} r={4} fill={vertical.accentHex} />
              <text x={geo.x(4) + 10} y={geo.y(data[4].primary) - 10} fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">
                {data[4].primary} °C · alert raised 4 h early
              </text>
            </g>
          ) : null}

          {/* X labels */}
          {data.map((d, i) => (
            <text key={d.label} x={geo.x(i)} y={height - 8} textAnchor="middle" fill={AXIS_TEXT} fontSize="11" fontFamily="JetBrains Mono">
              {d.label}
            </text>
          ))}

          {/* Crosshair */}
          {activePoint && active !== null ? (
            <g pointerEvents="none">
              <line x1={geo.x(active)} x2={geo.x(active)} y1={m.top} y2={geo.y(0)} stroke="rgba(248,250,252,0.35)" />
              {!isBars ? (
                <>
                  <circle cx={geo.x(active)} cy={geo.y(activePoint.primary)} r={6} fill={SURFACE} />
                  <circle cx={geo.x(active)} cy={geo.y(activePoint.primary)} r={4} fill={vertical.accentHex} />
                </>
              ) : null}
            </g>
          ) : null}

          {/* Hit areas: full-height slots, bigger than any mark */}
          {data.map((d, i) => (
            <rect
              key={`hit-${d.label}`}
              x={m.left + geo.slot * i}
              y={m.top}
              width={geo.slot}
              height={geo.innerH}
              fill="transparent"
              onPointerEnter={() => setActive(i)}
              onPointerMove={() => setActive(i)}
            />
          ))}
        </svg>
      ) : null}

      {/* Tooltip */}
      {activePoint && active !== null && width > 0 ? (
        <div
          className="glass-panel glass-blur pointer-events-none absolute z-10 min-w-[190px] rounded-xl px-3.5 py-2.5 font-mono text-[11px]"
          style={{
            left: Math.min(Math.max(geo.x(active) + 14, 8), width - 210),
            top: 12,
          }}
        >
          <div className="mb-1.5 text-[10px] uppercase tracking-[0.2em] text-slate-400">{activePoint.label}</div>
          <div className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="h-0 w-3.5 border-t-2" style={{ borderColor: vertical.accentHex }} />
              {vertical.primaryLabel}
            </span>
            <span className="font-semibold text-white">{fmt(activePoint.primary, unit)}</span>
          </div>
          {activePoint.lower !== undefined && activePoint.upper !== undefined && !isCold ? (
            <div className="mt-1 flex items-center justify-between gap-5">
              <span className="pl-[22px] text-slate-400">P10–P90</span>
              <span className="text-slate-200">
                {Math.round(activePoint.lower).toLocaleString()}–{Math.round(activePoint.upper).toLocaleString()}
              </span>
            </div>
          ) : null}
          <div className="mt-1 flex items-center justify-between gap-5">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="h-0 w-3.5 border-t-2 border-dashed" style={{ borderColor: vertical.secondaryHex }} />
              {vertical.secondaryLabel}
            </span>
            <span className="font-semibold text-white">{fmt(activePoint.secondary, unit)}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
