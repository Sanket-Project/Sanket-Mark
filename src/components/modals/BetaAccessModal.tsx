import { type FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { PRICING_TIERS, VERTICALS, type VerticalId } from '@/data/sanketData';

interface BetaAccessModalProps {
  open: boolean;
  selectedPlan: 'growth' | 'scale' | 'enterprise';
  onClose: () => void;
  onSoundCue: () => void;
}

export function BetaAccessModal({
  open,
  selectedPlan,
  onClose,
  onSoundCue,
}: BetaAccessModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [vertical, setVertical] = useState<VerticalId>('apparel');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const tier = PRICING_TIERS.find((t) => t.id === selectedPlan) ?? PRICING_TIERS[1];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSoundCue();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-void/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel relative w-full max-w-lg rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {!submitted ? (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/35 bg-teal/10 px-3 py-1 font-mono text-[11px] text-teal-bright">
              <ShieldCheck className="h-3.5 w-3.5" />
              {tier.name.toUpperCase()} TIER • {tier.razorpayPlanCode}
            </span>
            <h2 id="beta-modal-title" className="mt-4 font-display text-2xl font-bold text-white">
              Provision SANKET Beta Workspace
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Reserve an isolated PostgreSQL RLS tenant schema with pre-wired Chronos + LightGBM
              pipelines and Razorpay sandbox billing.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="beta-name" className="mb-1 block font-mono text-xs text-slate-400">
                  Full Name &amp; Role
                </label>
                <input
                  id="beta-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Sharma — VP Supply Chain"
                  className="w-full rounded-xl border border-slate-800 bg-void px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-teal focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="beta-email" className="mb-1 block font-mono text-xs text-slate-400">
                  Corporate Email
                </label>
                <input
                  id="beta-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@enterprise.com"
                  className="w-full rounded-xl border border-slate-800 bg-void px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-teal focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="beta-vertical" className="mb-1 block font-mono text-xs text-slate-400">
                  Primary Industry Vertical
                </label>
                <select
                  id="beta-vertical"
                  value={vertical}
                  onChange={(e) => setVertical(e.target.value as VerticalId)}
                  className="w-full rounded-xl border border-slate-800 bg-void px-3.5 py-2.5 text-sm text-white focus:border-teal focus:outline-none"
                >
                  {VERTICALS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-800/90 bg-void/70 px-3.5 py-2.5 font-mono text-[11px] text-slate-400">
                <CreditCard className="h-4 w-4 shrink-0 text-electric-bright" />
                <span>No charge today — Razorpay mandate activates only after beta approval.</span>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-700 to-teal-700 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              >
                Request Tenant Provisioning
              </button>
            </form>
          </>
        ) : (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-teal/40 bg-teal/15 text-teal-bright">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              Beta Request Logged
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Tenant onboarding brief queued for <span className="font-semibold text-white">{name}</span>{' '}
              ({tier.name} tier • {vertical}). Look out for your RLS onboarding credentials at{' '}
              <span className="font-mono text-teal-bright">{email}</span>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl border border-slate-700 bg-obsidian px-5 py-2.5 text-sm font-semibold text-white hover:border-slate-500"
            >
              Return to SANKET
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
