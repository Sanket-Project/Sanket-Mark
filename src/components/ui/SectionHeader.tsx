import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { SplitReveal } from './KineticText';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

type Accent = 'blue' | 'teal' | 'amber';

const ACCENT_TEXT: Record<Accent, string> = {
  blue: 'text-electric-bright',
  teal: 'text-teal-bright',
  amber: 'text-amber-bright',
};

const ACCENT_BAR: Record<Accent, string> = {
  blue: 'from-electric-bright',
  teal: 'from-teal-bright',
  amber: 'from-amber-bright',
};

interface SectionHeaderProps {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  accent?: Accent;
  className?: string;
  /** Right-aligned slot (controls, toggles) shown beside the copy on desktop. */
  aside?: ReactNode;
}

/**
 * Shared section heading: indexed eyebrow with an animated rule, a kinetic display
 * title and supporting copy. The <h2> carries `id` so sections can use aria-labelledby.
 */
export function SectionHeader({
  id,
  index,
  eyebrow,
  title,
  description,
  accent = 'teal',
  className,
  aside,
}: SectionHeaderProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-8 lg:flex-row lg:items-end',
        className
      )}
    >
      <div className="max-w-3xl">
        <div className="flex items-center gap-4">
          <span className={cn('eyebrow', ACCENT_TEXT[accent])}>{index}</span>
          <motion.span
            aria-hidden="true"
            className={cn('h-px w-14 origin-left bg-gradient-to-r to-transparent', ACCENT_BAR[accent])}
            initial={prefersReduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          <span className="eyebrow text-slate-400">{eyebrow}</span>
        </div>

        <SplitReveal
          as="h2"
          id={id}
          text={title}
          className="mt-5 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.6rem]"
        />

        {description ? (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            {description}
          </motion.div>
        ) : null}
      </div>

      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
