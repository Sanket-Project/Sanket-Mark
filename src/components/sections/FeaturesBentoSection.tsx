import { useState } from 'react';
import { Code2, X } from 'lucide-react';
import { TiltCard } from '@/components/ui/TiltCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal, RevealItem } from '@/components/ui/Reveal';
import { BentoVisual } from '@/components/visuals/BentoVisuals';
import { BENTO_FEATURES, type BentoFeature } from '@/data/sanketData';
import { cn } from '@/utils/cn';

const ACCENT = {
  blue: { glow: 'rgba(15, 107, 95, 0.2)', text: 'text-accent', badge: 'border-accent/30 bg-accent/10 text-accent' },
  teal: { glow: 'rgba(15, 107, 95, 0.2)', text: 'text-accent', badge: 'border-accent/30 bg-accent/10 text-accent' },
  amber: { glow: 'rgba(21, 24, 29, 0.18)', text: 'text-ink', badge: 'border-ink/30 bg-ink/10 text-ink' },
} as const;

function BentoCard({ feature, onSoundCue }: { feature: BentoFeature; onSoundCue: () => void }) {
  const [specOpen, setSpecOpen] = useState(false);
  const tone = ACCENT[feature.accent];
  const isHero = feature.visual === 'ensemble';
  const isCompact = feature.visual === 'radar' || feature.visual === 'tenants';

  return (
    <TiltCard
      as="article"
      className={cn('group h-full', feature.span)}
      glowColor={tone.glow}
      cursorTag="INSPECT"
      intensity={isHero ? 4 : 6}
    >
      <div className="flex h-full flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em]',
              tone.badge
            )}
          >
            {feature.badge}
          </span>
          <div className="text-right">
            <div className={cn('font-heading text-2xl font-semibold', tone.text)}>{feature.metric}</div>
            <div className="font-mono text-[10px] text-stone">{feature.metricLabel}</div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            'relative my-5 overflow-hidden',
            isHero ? 'h-44 sm:h-60 lg:h-[300px]' : isCompact ? 'h-36' : 'h-32 sm:h-36'
          )}
        >
          <BentoVisual kind={feature.visual} />
        </div>

        <div className="mt-auto">
          <h3
            className={cn(
              'font-heading font-semibold leading-tight text-ink',
              isHero ? 'text-2xl sm:text-3xl' : 'text-xl'
            )}
          >
            {feature.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{feature.summary}</p>

          <button
            type="button"
            aria-expanded={specOpen}
            aria-controls={`spec-${feature.id}`}
            onClick={() => {
              onSoundCue();
              setSpecOpen((v) => !v);
            }}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-ink"
          >
            <Code2 className="h-3.5 w-3.5" />
            {specOpen ? 'Hide spec' : 'View spec'}
          </button>
        </div>
      </div>

      {/* Hover / toggle reveal: the architecture spec slides up over the card */}
      <div
        id={`spec-${feature.id}`}
        className={cn(
          'absolute inset-x-0 bottom-0 z-20 border-t border-ink/15 bg-paper/95 p-5 transition-transform duration-500 ease-out-expo sm:p-6',
          specOpen
            ? 'translate-y-0'
            : 'pointer-events-none translate-y-full [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:translate-y-0'
        )}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">
            Architecture spec
          </span>
          {specOpen ? (
            <button
              type="button"
              onClick={() => setSpecOpen(false)}
              aria-label={`Close ${feature.badge} spec`}
              className="text-stone hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <code className={cn('mt-3 block whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed', tone.text)}>
          {feature.technicalSpec}
        </code>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {feature.highlights.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-ink/15 bg-paper-raised px-2.5 py-0.5 font-mono text-[10px] text-ink"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </TiltCard>
  );
}

export function FeaturesBentoSection({ onSoundCue }: { onSoundCue: () => void }) {
  return (
    <section id="features" aria-labelledby="features-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="features-title"
          index="02"
          eyebrow="Platform capabilities"
          title="Engineered from Postgres row-level security to conformal ML."
          accent="blue"
          description="Six load-bearing systems, one fabric. Hover any card to inspect the architecture behind it."
        />

        <Reveal
          stagger={0.08}
          className="mt-14 grid auto-rows-[minmax(0,auto)] grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5"
        >
          {BENTO_FEATURES.map((feature) => (
            <RevealItem key={feature.id} className={cn('min-h-[340px]', feature.span)}>
              <BentoCard feature={{ ...feature, span: '' }} onSoundCue={onSoundCue} />
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
