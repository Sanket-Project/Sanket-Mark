import { useState } from 'react';
import { Check, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { PRICING_TIERS } from '@/data/sanketData';
import { cn } from '@/utils/cn';

interface PricingSectionProps {
  onSoundCue: () => void;
  onSelectPlan: (planId: 'growth' | 'scale' | 'enterprise') => void;
}

export function PricingSection({ onSoundCue, onSelectPlan }: PricingSectionProps) {
  const [annual, setAnnual] = useState(true);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');

  return (
    <section id="pricing" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-teal-bright">
              08 // TRANSPARENT ENTERPRISE PRICING
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Scale Precision Without Surprise Seat Taxes.
            </h2>
            <p className="mt-4 text-base text-slate-300">
              Start in operational beta with full PostgreSQL RLS isolation and automated Razorpay
              subscription metering.
            </p>
          </div>

          {/* Billing & Currency Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Billing interval"
              className="inline-flex rounded-xl border border-slate-800 bg-obsidian p-1"
            >
              <button
                type="button"
                onClick={() => {
                  onSoundCue();
                  setAnnual(false);
                }}
                className={cn(
                  'rounded-lg px-3 py-1.5 font-mono text-xs transition-colors',
                  !annual ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => {
                  onSoundCue();
                  setAnnual(true);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors',
                  annual ? 'bg-teal/20 text-teal-bright' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                Annual
                <span className="rounded bg-teal/20 px-1.5 py-0.5 text-[10px]">-20%</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Currency selector"
              className="inline-flex rounded-xl border border-slate-800 bg-obsidian p-1"
            >
              {(['USD', 'INR'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => {
                    onSoundCue();
                    setCurrency(curr);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 font-mono text-xs transition-colors',
                    currency === curr
                      ? 'bg-electric/20 text-electric-bright'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const amount =
              currency === 'USD'
                ? annual
                  ? tier.annualUsd
                  : tier.monthlyUsd
                : annual
                  ? tier.annualInr
                  : tier.monthlyInr;

            const formattedPrice =
              currency === 'USD'
                ? `$${amount.toLocaleString()}`
                : `₹${amount.toLocaleString('en-IN')}`;

            return (
              <div
                key={tier.id}
                className={cn(
                  'relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition-transform duration-300',
                  tier.popular
                    ? 'glass-panel border-teal/45 shadow-[0_0_55px_-20px_rgba(20,184,166,0.45)]'
                    : 'glass-card'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold text-white">{tier.name}</h3>
                    {tier.popular ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-teal/40 bg-teal/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-bright">
                        <Sparkles className="h-3 w-3" />
                        Most Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{tier.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-2 border-y border-slate-800/80 py-5">
                    <span className="font-heading text-4xl font-bold text-white tabular-nums">
                      {formattedPrice}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      / month {annual ? '(billed annually)' : ''}
                    </span>
                  </div>

                  <div className="mt-4 font-mono text-xs font-medium text-electric-bright">
                    {tier.skuLimit}
                  </div>

                  <ul className="mt-5 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-bright" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-3">
                  <MagneticButton
                    type="button"
                    variant={tier.popular ? 'primary' : 'secondary'}
                    className="w-full"
                    cursorTag="SELECT"
                    onSoundCue={onSoundCue}
                    onClick={() => onSelectPlan(tier.id)}
                  >
                    {tier.ctaLabel}
                  </MagneticButton>
                  <div className="text-center font-mono text-[10px] text-slate-500">
                    PLAN ID: {tier.razorpayPlanCode}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Razorpay Integration Note */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-800/90 bg-obsidian/80 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-electric/35 bg-electric/10 text-electric-bright">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">
                Automated Subscription &amp; Usage Billing via Razorpay
              </p>
              <p className="text-xs text-slate-400">
                Supports global cards, corporate UPI, Netbanking, automated GST invoicing, and
                webhook-driven quota enforcement.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 font-mono text-[11px] text-teal-bright">
            <ShieldCheck className="h-3.5 w-3.5" />
            PCI-DSS &amp; SOC2 Aligned
          </span>
        </div>
      </div>
    </section>
  );
}
