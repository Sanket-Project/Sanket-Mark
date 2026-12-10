import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Distance (px) the element travels while fading in. */
  y?: number;
  /** Stagger direct <RevealItem> children instead of animating as one block. */
  stagger?: number;
  amount?: number;
  as?: 'div' | 'ul' | 'ol' | 'section' | 'article';
}

/**
 * Scroll-triggered fade/rise. Use alone, or with `stagger` + <RevealItem> children for
 * cascading grids. Animates transform/opacity only. No-op under reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  stagger,
  amount = 0.2,
  as = 'div',
}: RevealProps) {
  const prefersReduced = useReducedMotion();
  const Tag = motion[as];

  if (prefersReduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const variants: Variants = stagger
    ? { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
    : {
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT_EXPO, delay } },
      };

  return (
    <Tag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Tag>
  );
}

export const revealItemVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.85, ease: EASE_OUT_EXPO },
  },
};

export function RevealItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const Tag = motion[as];
  return (
    <Tag className={className} variants={revealItemVariants}>
      {children}
    </Tag>
  );
}
