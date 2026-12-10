import { type PointerEvent, useId, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { Reveal, RevealItem } from '@/components/ui/Reveal';
import { PRICING_TIERS, planPrice, type PlanSelection } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

interface PricingSectionProps {
  onSoundCue: () => void;
  onSelectPlan: (selection: PlanSelection) => void;
}

function PillToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ id: T; label: string; badge?: string }>;
  onChange: (v: T) => void;
}) {
  const layoutId = useId();
  const prefersReduced = useReducedMotion();
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-slate-800 bg-obsidian/80 p-1">
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.id)}
            className={cn(
              'relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs transition-colors',
              selected ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            )}
          >
            {selected ? (
              <motion.span
                layoutId={prefersReduced ? undefined : layoutId}
                className="absolute inset-0 rounded-full bg-slate-800"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative">{o.label}</span>
            {o.badge ? <span className="relative rounded-full bg-teal/20 px-1.5 py-0.5 text-[10px] text-teal-bright">{o.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function PricingSection({ onSoundCue, onSelectPlan }: PricingSectionProps) {
  const [annual, setAnnual] = useState(true);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');

  const trackSpotlight = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="pricing-title"
          index="08"
          eyebrow="Transparent pricing"
          title="Scale precision without seat taxes."
          accent="teal"
          description="Every tier runs in its own PostgreSQL RLS tenant with Razorpay subscription and usage metering built in."
          aside={
            <div className="flex flex-wrap gap-3">
              <PillToggle
                label="Billing interval"
                value={annual ? 'annual' : 'monthly'}
                onChange={(v) => {
                  onSoundCue();
                  setAnnual(v === 'annual');
                }}
                options={[
                  { id: 'monthly', label: 'Monthly' },
                  { id: 'annual', label: 'Annual', badge: '-20%' },
                ]}
              />
              <PillToggle
                label="Currency"
                value={currency}
                onChange={(v) => {
                  onSoundCue();
                  setCurrency(v);
                }}
                options={[
                  { id: 'USD', label: 'USD' },
                  { id: 'INR', label: 'INR' },
                ]}
              />
            </div>
          }
        />

        <Reveal stagger={0.1} className="mt-14 grid gap-5 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const amount = planPrice(tier, annual, currency);
            return (
              <RevealItem key={tier.id} className="h-full">
                <article
                  onPointerMove={trackSpotlight}
                  aria-labelledby={`tier-${tier.id}`}
                  className={cn(
                    'spotlight-border relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-7 sm:p-9',
                    tier.popular ? 'glass-panel' : 'glass-card'
                  )}
                  style={tier.popular ? { boxShadow: '0 40px 120px -50px rgba(20,184,166,0.55)' } : undefined}
                >
                  {tier.popular ? (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-bright to-transparent"
                    />
                  ) : null}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 id={`tier-${tier.id}`} className="font-display text-2xl font-semibold text-white">
                        {tier.name}
                      </h3>
                      {tier.popular ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-teal/40 bg-teal/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-bright">
                          <Sparkles className="h-3 w-3" />
                          Most popular
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{tier.tagline}</p>

                    <div className="mt-7 border-y border-slate-800/80 py-6">
                      <p className="flex items-baseline gap-2">
                        <span className="font-heading text-5xl font-semibold tracking-tight text-white">
                          <AnimatedCounter
                            value={amount}
                            prefix={currency === 'USD' ? '$' : '₹'}
                            locale={currency === 'USD' ? 'en-US' : 'en-IN'}
                            duration={1.2}
                          />
                        </span>
                        <span className="font-mono text-xs text-slate-400">/ month</span>
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                        {annual ? 'Billed annually' : 'Billed monthly'} · {currency === 'INR' ? '+18% GST' : 'excl. taxes'}
                      </p>
                    </div>

                    <p className="mt-5 font-mono text-xs font-medium text-electric-bright">{tier.skuLimit}</p>

                    <ul className="mt-5 space-y-3">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-bright" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-9 space-y-3">
                    <MagneticButton
                      type="button"
                      variant={tier.popular ? 'primary' : 'secondary'}
                      className="w-full"
                      cursorTag="SELECT"
                      onSoundCue={onSoundCue}
                      onClick={() => onSelectPlan({ plan: tier.id, annual, currency })}
                    >
                      {tier.ctaLabel}
                    </MagneticButton>
                    <p className="text-center font-mono text-[10px] text-slate-400">Razorpay plan · {tier.razorpayPlanCode}</p>
                  </div>
                </article>
              </RevealItem>
            );
          })}
        </Reveal>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-800/90 bg-obsidian/70 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-electric/35 bg-electric/10 text-electric-bright">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Subscription &amp; usage billing via Razorpay</p>
              <p className="text-xs text-slate-400">
                Cards, corporate UPI and netbanking, automated GST invoicing, webhook-driven quota enforcement.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 font-mono text-[11px] text-teal-bright">
            <ShieldCheck className="h-3.5 w-3.5" />
            PCI-DSS &amp; SOC 2 aligned
          </span>
        </div>
      </div>
    </section>
  );
}
