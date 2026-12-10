import { type FormEvent, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUp, ArrowUpRight, CheckCircle2, Github, Shield } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SanketMark } from '@/components/ui/SanketMark';
import { useSmoothScroll } from '@/providers/SmoothScrollProvider';
import type { PlanId } from '@/data/sanketData';
import { cn } from '@/utils/cn';

interface FooterProps {
  onSoundCue: () => void;
  onOpenLegal: (doc: 'privacy' | 'terms' | 'gxp') => void;
  onOpenBetaModal: (plan?: PlanId) => void;
}

const PLATFORM_LINKS = [
  { label: 'Chaos → Clarity', href: '#problem-solution' },
  { label: 'Platform capabilities', href: '#features' },
  { label: 'Forecast lab', href: '#sandbox' },
  { label: 'Five verticals', href: '#verticals' },
  { label: '5-stage ML pipeline', href: '#pipeline' },
  { label: 'Pricing', href: '#pricing' },
];

const LEGAL_LINKS: Array<{ label: string; doc: 'privacy' | 'terms' | 'gxp' }> = [
  { label: '21 CFR Part 11 brief', doc: 'gxp' },
  { label: 'Privacy & RLS policy', doc: 'privacy' },
  { label: 'Beta terms of service', doc: 'terms' },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Closing act: a final CTA band, link columns with legal docs + newsletter,
 * and an oversized outlined wordmark that fills with gradient as it enters.
 */
export function Footer({ onSoundCue, onOpenLegal, onOpenBetaModal }: FooterProps) {
  const prefersReduced = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSoundCue();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    // Simulated subscription — nothing leaves the browser on this marketing build.
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-[#030508]">
      {/* Closing CTA */}
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <div
          className="aurora pointer-events-none absolute left-1/2 top-10 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-electric/25 via-teal/20 to-amber/15"
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow text-teal-bright">Next shipment</p>
            <h2 className="mt-4 font-display text-[2.2rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">
              Turn volatile demand into <span className="text-gradient-sanket">precise decisions.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Join the operational beta. Bring one vertical and a year of history — get calibrated
              P10/P50/P90 forecasts and replenishment directives inside two weeks.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MagneticButton type="button" size="lg" onSoundCue={onSoundCue} onClick={() => onOpenBetaModal('scale')} cursorTag="LAUNCH">
              Request beta access
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              type="button"
              size="lg"
              variant="secondary"
              onSoundCue={onSoundCue}
              onClick={() => scrollTo('#sandbox')}
              cursorTag="TRY"
            >
              Run a forecast
            </MagneticButton>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 border-t border-white/5 pt-14 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <a href="#hero" className="inline-flex items-center gap-2.5" aria-label="SANKET — back to top">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-obsidian">
                <SanketMark className="h-6 w-6" />
              </span>
              <span className="font-display text-lg font-bold tracking-[0.18em] text-white">SANKET</span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              Predictive supply chain intelligence for apparel, electronics, pharma, agriculture and
              hardware — ensembled ML, zero-shot Chronos and PostgreSQL row-level security.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href="https://github.com/Sanket-Project/Sanket-Mark"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onSoundCue}
                data-cursor="GITHUB"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-obsidian px-4 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Github className="h-4 w-4" />
                Sanket-Project/Sanket-Mark
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal/5 px-3 py-2 font-mono text-[11px] text-teal-bright">
                <Shield className="h-3.5 w-3.5" />
                Beta v2.4
              </span>
            </div>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300">Platform</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {PLATFORM_LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="group inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-white">
                      <span className="h-px w-0 bg-teal-bright transition-all duration-300 group-hover:w-3" />
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300">Governance</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {LEGAL_LINKS.map((l) => (
                  <li key={l.doc}>
                    <button
                      type="button"
                      onClick={() => {
                        onSoundCue();
                        onOpenLegal(l.doc);
                      }}
                      className="group inline-flex items-center gap-1.5 text-left text-slate-400 transition-colors hover:text-white"
                    >
                      <span className="h-px w-0 bg-teal-bright transition-all duration-300 group-hover:w-3" />
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300">Release dispatch</h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Monthly notes on Chronos benchmarks, elasticity models and new connectors. No spam.
            </p>
            <form onSubmit={handleSubmit} className="mt-4" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Work email address
              </label>
              <div
                className={cn(
                  'flex items-center gap-2 rounded-full border bg-obsidian p-1.5 pl-4 transition-colors focus-within:border-teal',
                  status === 'error' ? 'border-amber' : 'border-white/10'
                )}
              >
                <input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  aria-invalid={status === 'error'}
                  aria-describedby={status !== 'idle' ? 'newsletter-status' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="you@company.com"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Join
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div id="newsletter-status" aria-live="polite" className="mt-2 min-h-[1.25rem]">
                {status === 'error' ? (
                  <p className="font-mono text-xs text-amber-bright">Please enter a valid work email.</p>
                ) : null}
                {status === 'subscribed' ? (
                  <p className="inline-flex items-center gap-1.5 font-mono text-xs text-teal-bright">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    You’re on the list (demo — nothing was sent).
                  </p>
                ) : null}
              </div>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/5 py-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SANKET Predictive Systems · Operational beta</p>
          <p className="font-mono text-[11px]">Multi-tenant RLS · Conformal P10/P50/P90 · WCAG 2.1 AA</p>
          <button
            type="button"
            onClick={() => {
              onSoundCue();
              scrollTo(0);
            }}
            data-cursor="TOP"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            BACK TO TOP
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="relative select-none overflow-hidden" aria-hidden="true">
        <motion.p
          initial={prefersReduced ? false : { y: '35%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.2, ease: EASE }}
          className="text-outline -mb-[0.18em] whitespace-nowrap text-center font-display text-[18.5vw] font-bold leading-none tracking-[-0.04em]"
        >
          SANKET
        </motion.p>
      </div>
    </footer>
  );
}
