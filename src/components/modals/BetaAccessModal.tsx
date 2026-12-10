import { type FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, CreditCard, Loader2, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  formatPlanPrice,
  planPrice,
  PRICING_TIERS,
  type PlanSelection,
  VERTICALS,
  type VerticalId,
} from '@/data/sanketData';
import { cn } from '@/utils/cn';

interface BetaAccessModalProps {
  open: boolean;
  selection: PlanSelection;
  onClose: () => void;
  onSoundCue: () => void;
  onChimeCue: () => void;
}

type Step = 'plan' | 'details' | 'mandate' | 'done';
const STEPS: Array<{ id: Exclude<Step, 'done'>; label: string }> = [
  { id: 'plan', label: 'Plan' },
  { id: 'details', label: 'Workspace' },
  { id: 'mandate', label: 'Mandate' },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Three-step checkout *simulation* (plan → workspace → Razorpay mandate preview).
 * Nothing is charged or transmitted: the brief asked for a simulated checkout, and the
 * final step says so explicitly.
 */
export function BetaAccessModal({ open, selection, onClose, onSoundCue, onChimeCue }: BetaAccessModalProps) {
  const [step, setStep] = useState<Step>('plan');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [vertical, setVertical] = useState<VerticalId>('apparel');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (open) {
      setStep('plan');
      setError(null);
      setProcessing(false);
    }
  }, [open]);

  const tier = PRICING_TIERS.find((t) => t.id === selection.plan) ?? PRICING_TIERS[1];
  const monthly = planPrice(tier, selection.annual, selection.currency);
  const termMonths = selection.annual ? 12 : 1;
  const subtotal = monthly * termMonths;
  const tax = selection.currency === 'INR' ? Math.round(subtotal * 0.18) : 0;

  const submitDetails = (e: FormEvent) => {
    e.preventDefault();
    onSoundCue();
    if (!name.trim()) return setError('Please add your name and role.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Please enter a valid work email.');
    setError(null);
    setStep('mandate');
  };

  const authorise = () => {
    onSoundCue();
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      setStep('done');
      onChimeCue();
    }, 1100);
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const fieldClass =
    'w-full rounded-xl border border-slate-700 bg-void px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal focus:outline-none';

  return (
    <Modal open={open} onClose={onClose} labelledBy="beta-modal-title" closeLabel="Close checkout">
      {step !== 'done' ? (
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/35 bg-teal/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-teal-bright">
            <ShieldCheck className="h-3.5 w-3.5" />
            {tier.name.toUpperCase()} · {tier.razorpayPlanCode}
          </span>
          <h2 id="beta-modal-title" className="mt-4 pr-10 font-display text-2xl font-semibold text-white">
            Provision your SANKET workspace
          </h2>

          {/* Stepper */}
          <ol className="mt-5 flex items-center gap-2" aria-label="Checkout progress">
            {STEPS.map((s, i) => (
              <li key={s.id} className="flex flex-1 items-center gap-2" aria-current={i === stepIndex ? 'step' : undefined}>
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px]',
                    i < stepIndex && 'border-teal bg-teal/20 text-teal-bright',
                    i === stepIndex && 'border-white text-white',
                    i > stepIndex && 'border-slate-700 text-slate-400'
                  )}
                >
                  {i < stepIndex ? '✓' : i + 1}
                </span>
                <span className={cn('font-mono text-[10px] uppercase tracking-[0.14em]', i === stepIndex ? 'text-white' : 'text-slate-400')}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 ? <span className="h-px flex-1 bg-slate-800" /> : null}
              </li>
            ))}
          </ol>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="mt-6"
            >
              {step === 'plan' ? (
                <div>
                  <dl className="space-y-2.5 rounded-2xl border border-slate-800 bg-void/70 p-4 font-mono text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Plan</dt>
                      <dd className="text-white">{tier.name} · {tier.skuLimit}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Billing</dt>
                      <dd className="text-white">
                        {formatPlanPrice(monthly, selection.currency)} / mo · {selection.annual ? 'annual' : 'monthly'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">{selection.annual ? '12-month subtotal' : 'First month'}</dt>
                      <dd className="text-white">{formatPlanPrice(subtotal, selection.currency)}</dd>
                    </div>
                    {tax ? (
                      <div className="flex justify-between">
                        <dt className="text-slate-400">GST (18%)</dt>
                        <dd className="text-white">{formatPlanPrice(tax, selection.currency)}</dd>
                      </div>
                    ) : null}
                    <div className="flex justify-between border-t border-slate-800 pt-2.5">
                      <dt className="text-slate-300">Due today</dt>
                      <dd className="font-semibold text-teal-bright">{formatPlanPrice(0, selection.currency)}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Beta workspaces are free until approval. The Razorpay mandate only activates once your
                    tenant is provisioned.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSoundCue();
                      setStep('details');
                    }}
                    className="mt-6 w-full rounded-full bg-gradient-to-r from-blue-600 to-teal-600 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  >
                    Continue
                  </button>
                </div>
              ) : null}

              {step === 'details' ? (
                <form onSubmit={submitDetails} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="beta-name" className="mb-1 block font-mono text-[11px] text-slate-400">
                      Full name &amp; role
                    </label>
                    <input id="beta-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee — VP Supply Chain" className={fieldClass} />
                  </div>
                  <div>
                    <label htmlFor="beta-email" className="mb-1 block font-mono text-[11px] text-slate-400">
                      Work email
                    </label>
                    <input id="beta-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jordan@company.com" className={fieldClass} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="beta-company" className="mb-1 block font-mono text-[11px] text-slate-400">
                        Company
                      </label>
                      <input id="beta-company" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Retail" className={fieldClass} />
                    </div>
                    <div>
                      <label htmlFor="beta-vertical" className="mb-1 block font-mono text-[11px] text-slate-400">
                        Primary vertical
                      </label>
                      <select id="beta-vertical" value={vertical} onChange={(e) => setVertical(e.target.value as VerticalId)} className={fieldClass}>
                        {VERTICALS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {error ? (
                    <p role="alert" className="font-mono text-xs text-amber-bright">
                      {error}
                    </p>
                  ) : null}
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setStep('plan')} className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 px-4 py-3 text-sm text-slate-200 hover:border-slate-500">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button type="submit" className="flex-1 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 py-3 text-sm font-semibold text-white hover:opacity-95">
                      Review mandate
                    </button>
                  </div>
                </form>
              ) : null}

              {step === 'mandate' ? (
                <div>
                  <div className="rounded-2xl border border-slate-800 bg-void/70 p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-electric/40 bg-electric/10 text-electric-bright">
                        <CreditCard className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">Razorpay subscription mandate (preview)</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {tier.razorpayPlanCode} · {formatPlanPrice(monthly, selection.currency)}/mo after approval
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-slate-400">
                      This is a simulated checkout for the marketing site — no payment details are collected
                      and nothing is charged or sent. In the product, Razorpay Checkout opens here.
                    </p>
                  </div>
                  <div className="mt-6 flex gap-3">
                    <button type="button" onClick={() => setStep('details')} className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 px-4 py-3 text-sm text-slate-200 hover:border-slate-500">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={authorise}
                      disabled={processing}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-70"
                    >
                      {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {processing ? 'Provisioning tenant…' : 'Simulate provisioning'}
                    </button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </>
      ) : (
        <div className="py-6 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-teal/40 bg-teal/15 text-teal-bright"
          >
            <CheckCircle2 className="h-8 w-8" />
          </motion.div>
          <h2 id="beta-modal-title" className="mt-5 font-display text-2xl font-semibold text-white">
            Request logged
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Thanks{name ? `, ${name.split(/[—-]/)[0].trim()}` : ''}. A {tier.name} workspace brief for{' '}
            {VERTICALS.find((v) => v.id === vertical)?.name ?? vertical}
            {company ? ` at ${company}` : ''} is queued. This demo doesn’t send anything — in production,
            onboarding details would go to <span className="font-mono text-teal-bright">{email}</span>.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-7 rounded-full border border-slate-700 bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:border-slate-500"
          >
            Back to SANKET
          </button>
        </div>
      )}
    </Modal>
  );
}
