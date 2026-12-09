import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { PLATFORM_METRICS } from '@/data/sanketData';

const STACK_LOGOS = [
  'CHRONOS-T5',
  'DEEPAR PROBABILISTIC',
  'LIGHTGBM STACKER',
  'POSTGRESQL RLS',
  'PGVECTOR 768-DIM',
  'WEBSOCKET STREAM',
  'SHOPIFY / NETSUITE',
  'FDA OPEN-DATA',
  'RAZORPAY METERING',
  '21 CFR PART 11',
];

export function MetricsSection() {
  return (
    <section id="metrics" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-teal-bright">
                06 // OPERATIONAL BENCHMARKS
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-4xl">
                Built for Enterprise Telemetry at Scale.
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Production-grade schema isolation, real-time external ingestion, and high-dimensional
              embedding memory engineered into every workspace.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {PLATFORM_METRICS.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-slate-800/80 bg-void/65 p-5"
              >
                <div className="font-heading text-3xl font-bold text-white sm:text-4xl">
                  <AnimatedCounter
                    value={m.value}
                    suffix={m.suffix}
                    decimals={m.decimals ?? 0}
                  />
                </div>
                <div className="mt-2 font-heading text-sm font-bold text-teal-bright">
                  {m.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{m.sublabel}</p>
              </div>
            ))}
          </div>

          {/* Ecosystem Connectors Marquee */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800/80 bg-void/70 py-3">
            <div className="animate-marquee-scroll flex w-max items-center gap-6 px-4">
              {[...STACK_LOGOS, ...STACK_LOGOS].map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs tracking-wider text-slate-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-electric-bright" />
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
