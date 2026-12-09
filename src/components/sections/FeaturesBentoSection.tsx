import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Cpu,
  Database,
  GitBranch,
  Lock,
  Radio,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { TiltCard } from '@/components/ui/TiltCard';
import { BENTO_FEATURES, type BentoFeature } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const FEATURE_ICONS: Record<string, typeof Cpu> = {
  'ml-ensemble': Cpu,
  'causal-elasticity': TrendingUp,
  'optimization-suite': GitBranch,
  'pharma-gxp': ShieldAlert,
  'signal-ingestion': Radio,
  'enterprise-rls': Database,
};

function BentoFeatureCard({
  feature,
  onSoundCue,
}: {
  feature: BentoFeature;
  onSoundCue: () => void;
}) {
  const [showSpec, setShowSpec] = useState(false);
  const Icon = FEATURE_ICONS[feature.id] ?? Activity;

  const glowColor =
    feature.accent === 'teal'
      ? 'rgba(20, 184, 166, 0.2)'
      : feature.accent === 'amber'
        ? 'rgba(245, 158, 11, 0.18)'
        : 'rgba(59, 130, 246, 0.2)';

  const badgeTone =
    feature.accent === 'teal'
      ? 'border-teal/30 bg-teal/10 text-teal-bright'
      : feature.accent === 'amber'
        ? 'border-amber/30 bg-amber/10 text-amber-bright'
        : 'border-electric/30 bg-electric/10 text-electric-bright';

  const metricTone =
    feature.accent === 'teal'
      ? 'text-teal-bright'
      : feature.accent === 'amber'
        ? 'text-amber-bright'
        : 'text-electric-bright';

  return (
    <TiltCard className={cn('h-full p-6 sm:p-7', feature.span)} glowColor={glowColor}>
      <div className="flex h-full flex-col justify-between gap-6">
        <div>
          <div className="flex items-start justify-between gap-4">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider',
                badgeTone
              )}
            >
              <Icon className="h-3 w-3" />
              {feature.badge}
            </span>
            <div className="text-right">
              <div className={cn('font-heading text-2xl font-extrabold tabular-nums', metricTone)}>
                {feature.metric}
              </div>
              <div className="font-mono text-[10px] text-slate-400">{feature.metricLabel}</div>
            </div>
          </div>

          <h3 className="mt-5 font-heading text-xl font-bold text-white sm:text-2xl">
            {feature.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{feature.summary}</p>
        </div>

        <div className="space-y-4">
          {/* Interactive Hover/Click Spec Drawer */}
          <div className="rounded-xl border border-slate-800/90 bg-void/75 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <Lock className="h-3 w-3 text-teal" />
                Architecture Spec
              </span>
              <button
                type="button"
                onClick={() => {
                  onSoundCue();
                  setShowSpec((prev) => !prev);
                }}
                aria-expanded={showSpec}
                className="font-mono text-[10px] text-electric-bright hover:underline"
              >
                {showSpec ? 'Hide Pipeline Code' : 'Inspect Expression'}
              </button>
            </div>
            {showSpec ? (
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-teal-bright">
                {feature.technicalSpec}
              </pre>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {feature.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-slate-800 bg-obsidian px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

export function FeaturesBentoSection({ onSoundCue }: { onSoundCue: () => void }) {
  const prefersReduced = useReducedMotion();

  return (
    <section id="features" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric-bright">
            02 // CORE ARCHITECTURE
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Engineered from PostgreSQL RLS to Conformal ML.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Every layer of SANKET is purpose-built for operational scale: multi-tenant security,
            zero-shot embeddings, causal optimization, and regulatory auditability in one unified fabric.
          </p>
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0.92, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4 }}
          className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {BENTO_FEATURES.map((feature) => (
            <BentoFeatureCard key={feature.id} feature={feature} onSoundCue={onSoundCue} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
