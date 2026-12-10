import { motion } from 'framer-motion';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal, RevealItem } from '@/components/ui/Reveal';
import { PLATFORM_METRICS } from '@/data/sanketData';
import { cn } from '@/utils/cn';

const CONNECTORS_A = ['Shopify', 'NetSuite', 'SAP S/4HANA', 'WooCommerce', 'Razorpay', 'Custom webhooks', 'PostgreSQL RLS', 'pgvector'];
const CONNECTORS_B = ['Weather telemetry', 'Google Trends', 'Reddit sentiment', 'FDA open data', 'Competitor pricing', 'WebSocket bus', '21 CFR Part 11 ledger'];

/** Visual meter fill per metric (purely decorative; the number is the data). */
const METER: Record<string, number> = {
  'PostgreSQL RLS Tables': 0.78,
  'External Signal Connectors': 0.7,
  'Vector SKU Embeddings': 0.9,
  'Industry Verticals': 1,
  'Operational Uptime': 0.999,
};

function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="marquee overflow-hidden py-3 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div
        aria-hidden="true"
        className={cn(
          'marquee-track flex w-max items-center gap-10',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee-scroll'
        )}
      >
        {[...items, ...items].map((name, i) => (
          <span key={`${name}-${i}`} className="inline-flex items-center gap-3 whitespace-nowrap font-heading text-lg text-slate-300 sm:text-2xl">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-electric-bright to-teal-bright" />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function MetricsSection() {
  // Spotlight the three headline metrics from the brief; the rest sit in a quieter row.
  const headline = PLATFORM_METRICS.filter((m) =>
    ['PostgreSQL RLS Tables', 'External Signal Connectors', 'Operational Uptime'].includes(m.label)
  );
  const secondary = PLATFORM_METRICS.filter((m) => !headline.includes(m));

  return (
    <section id="metrics" aria-labelledby="metrics-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="metrics-title"
          index="06"
          eyebrow="Operational benchmarks"
          title="Built for enterprise telemetry at scale."
          accent="teal"
        />

        <Reveal stagger={0.1} className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-slate-800/80 bg-slate-800/80 md:grid-cols-3">
          {headline.map((m, i) => (
            <RevealItem key={m.label} className="relative flex flex-col justify-between gap-10 bg-void p-7 sm:p-10">
              <span className="font-mono text-[10px] tracking-[0.2em] text-slate-400">0{i + 1}</span>
              <div>
                <p className="font-heading text-[clamp(3.5rem,8vw,6.5rem)] font-semibold leading-none tracking-tight text-white">
                  <AnimatedCounter value={m.value} suffix={m.suffix} decimals={m.decimals ?? 0} duration={2} />
                </p>
                <h3 className="mt-4 font-heading text-base font-semibold text-teal-bright">{m.label}</h3>
                <p className="mt-1 text-sm text-slate-400">{m.sublabel}</p>
                <div aria-hidden="true" className="mt-6 h-px w-full bg-slate-800">
                  <motion.div
                    className="h-px origin-left bg-sanket-line"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: METER[m.label] ?? 0.8 }}
                    viewport={{ once: true }}
                    transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.2 + i * 0.1 }}
                  />
                </div>
              </div>
            </RevealItem>
          ))}
        </Reveal>

        <Reveal className="mt-4 grid gap-4 sm:grid-cols-2">
          {secondary.map((m) => (
            <div key={m.label} className="flex items-center justify-between gap-6 rounded-2xl border border-slate-800/80 bg-obsidian/50 px-6 py-5">
              <div>
                <h3 className="font-heading text-sm font-semibold text-white">{m.label}</h3>
                <p className="mt-0.5 text-xs text-slate-400">{m.sublabel}</p>
              </div>
              <p className="font-heading text-3xl font-semibold text-white">
                <AnimatedCounter value={m.value} suffix={m.suffix} decimals={m.decimals ?? 0} />
              </p>
            </div>
          ))}
        </Reveal>

        <div className="mt-16">
          <p className="eyebrow text-center text-slate-400">Connectors &amp; signal sources</p>
          <ul className="sr-only">
            {[...CONNECTORS_A, ...CONNECTORS_B].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="mt-6 border-y border-slate-800/80">
            <Marquee items={CONNECTORS_A} />
            <div className="h-px bg-slate-800/80" />
            <Marquee items={CONNECTORS_B} reverse />
          </div>
        </div>
      </div>
    </section>
  );
}
