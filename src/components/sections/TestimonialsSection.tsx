import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { TiltCard } from '@/components/ui/TiltCard';
import { TESTIMONIALS } from '@/data/sanketData';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function TestimonialsSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section id="testimonials" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-amber-bright">
              07 // BETA PARTNER OUTCOMES
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Trusted by Supply Chain Leaders.
            </h2>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            * Representative Operational Beta Case Scenarios
          </span>
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0.92, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4 }}
          className="mt-10 grid gap-6 md:grid-cols-3"
        >
          {TESTIMONIALS.map((item) => (
            <TiltCard key={item.author} className="p-6 sm:p-7" glowColor="rgba(20, 184, 166, 0.15)">
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-teal/30 bg-teal/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-teal-bright">
                      {item.impact}
                    </span>
                    <Quote className="h-5 w-5 text-slate-600" />
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                    “{item.quote}”
                  </p>
                </div>

                <div className="border-t border-slate-800/80 pt-4">
                  <div className="font-heading text-sm font-bold text-white">{item.author}</div>
                  <div className="mt-0.5 text-xs text-slate-400">{item.role}</div>
                  <div className="mt-1 font-mono text-[11px] text-electric-bright">
                    {item.company}
                  </div>
                </div>
              </div>
            </TiltCard>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
