import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export type LegalDocId = 'privacy' | 'terms' | 'gxp' | null;

const DOCS: Record<Exclude<LegalDocId, null>, { title: string; badge: string; body: string[] }> = {
  gxp: {
    title: 'Pharma GxP & 21 CFR Part 11 Architecture Brief',
    badge: 'REGULATORY COMPLIANCE',
    body: [
      'SANKET enforces append-only audit logging across all forecast overrides, cold-chain alert acknowledgements, and batch release checkpoints.',
      'Each ledger entry incorporates actor identity, UTC timestamp, prior row SHA-256 digest, and electronic signature attribution inside RLS-protected PostgreSQL partitions.',
      'Continuous 2°C–8°C thermal corridor monitoring pairs live IoT telemetry with weather delay predictors to alert QA teams hours before an excursion occurs.',
    ],
  },
  privacy: {
    title: 'Multi-Tenant Privacy & PostgreSQL RLS Policy',
    badge: 'DATA ISOLATION',
    body: [
      'Every customer workspace operates behind strict PostgreSQL Row-Level Security (RLS) policies scoped by cryptographic tenant_id claims across 31+ relational and vector tables.',
      'Proprietary demand histories and 768-dimensional SKU embeddings are never shared cross-tenant.',
      'All WebSocket external signal streams and webhook payloads from Shopify, NetSuite, SAP, and Razorpay are encrypted in transit (TLS 1.3) and at rest (AES-256).',
    ],
  },
  terms: {
    title: 'Operational Beta Terms of Service',
    badge: 'BETA AGREEMENT',
    body: [
      'SANKET Operational Beta workspaces include deterministic fallback schedules, calibrated P10/P50/P90 uncertainty bands, and 99.9% SLA telemetry targets.',
      'Subscription billing and metered SKU overages are processed via Razorpay with automated GST/tax documentation and instant webhook state synchronization.',
      'This marketing showcase runs interactive client-side forecast simulations using synthetic benchmark series.',
    ],
  },
};

export function LegalModal({ docId, onClose }: { docId: LegalDocId; onClose: () => void }) {
  useEffect(() => {
    if (!docId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docId, onClose]);

  if (!docId) return null;
  const doc = DOCS[docId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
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
          aria-label="Close document modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/35 bg-electric/10 px-3 py-1 font-mono text-[11px] text-electric-bright">
          <ShieldCheck className="h-3.5 w-3.5" />
          {doc.badge}
        </span>
        <h2 id="legal-modal-title" className="mt-4 font-display text-xl font-bold text-white">
          {doc.title}
        </h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
          {doc.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
