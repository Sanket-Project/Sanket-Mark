import { type FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Github, Shield } from 'lucide-react';
import { cn } from '@/utils/cn';

interface FooterProps {
  onSoundCue: () => void;
  onOpenLegal: (doc: 'privacy' | 'terms' | 'gxp') => void;
}

export function Footer({ onSoundCue, onOpenLegal }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSoundCue();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error');
      return;
    }
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <footer className="relative border-t border-slate-800/80 bg-[#030508] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Story */}
          <div className="lg:col-span-5">
            <a href="#hero" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-obsidian">
                <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
                  <path
                    d="M44 19.5C44 16.46 41.54 14 38.5 14H24.5C19.81 14 16 17.81 16 22.5C16 27.19 19.81 31 24.5 31H39.5C44.19 31 48 34.81 48 39.5C48 44.19 44.19 48 39.5 48H25.5C22.46 48 20 45.54 20 42.5"
                    stroke="#2DD4BF"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-display text-lg font-extrabold tracking-wider text-white">
                SANKET
              </span>
            </a>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              From volatile demand to precise supply chain decisions — SANKET turns uncertainty into
              a competitive advantage. Built with 5-stage ensembled ML, causal inference, and
              PostgreSQL RLS security.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="https://github.com/Sanket-Project/Sanket-Mark"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSoundCue()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-obsidian px-3.5 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
              >
                <Github className="h-4 w-4" />
                Sanket-Project/Sanket-Mark
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-teal/25 bg-teal/5 px-3 py-2 font-mono text-[11px] text-teal-bright">
                <Shield className="h-3.5 w-3.5" />
                Operational Beta v2.4
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-3">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#problem-solution" className="hover:text-white">
                    Chaos vs. Clarity
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Architecture Bento
                  </a>
                </li>
                <li>
                  <a href="#sandbox" className="hover:text-white">
                    Forecast Sandbox
                  </a>
                </li>
                <li>
                  <a href="#verticals" className="hover:text-white">
                    5 Industry Verticals
                  </a>
                </li>
                <li>
                  <a href="#pipeline" className="hover:text-white">
                    5-Stage ML Pipeline
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Governance &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      onOpenLegal('gxp');
                    }}
                    className="text-left hover:text-white"
                  >
                    21 CFR Part 11 Brief
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      onOpenLegal('privacy');
                    }}
                    className="text-left hover:text-white"
                  >
                    Privacy &amp; RLS Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      onOpenLegal('terms');
                    }}
                    className="text-left hover:text-white"
                  >
                    Terms of Beta Service
                  </button>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white">
                    Razorpay Billing
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Signup */}
          <div className="lg:col-span-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              Engineering &amp; Release Dispatch
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              Monthly notes on Chronos benchmarks, causal elasticity models, and new connector
              releases. Zero spam.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-2.5" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Work email address
              </label>
              <div className="flex gap-2">
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="director@enterprise.com"
                  className={cn(
                    'w-full rounded-xl border bg-obsidian px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none',
                    status === 'error'
                      ? 'border-amber focus:border-amber'
                      : 'border-slate-800 focus:border-teal'
                  )}
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
                >
                  Join
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status === 'error' ? (
                <p role="alert" className="font-mono text-xs text-amber-bright">
                  Please enter a valid work email address.
                </p>
              ) : null}
              {status === 'subscribed' ? (
                <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-teal-bright">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Subscribed to SANKET release dispatches.
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SANKET Predictive Systems. Operational Beta Release.</p>
          <p className="font-mono text-[11px] text-slate-400">
            Multi-Tenant PostgreSQL RLS • Conformal P10/P50/P90 • WCAG 2.1 AA
          </p>
        </div>
      </div>
    </footer>
  );
}
