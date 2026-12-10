import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  /** Use locale grouping (1,234). */
  grouped?: boolean;
  /** Tabular digits — use only where numbers align in columns, not on hero figures. */
  tabular?: boolean;
  /** Locale for digit grouping (e.g. 'en-IN' for lakh grouping). */
  locale?: string;
}

function format(v: number, decimals: number, grouped: boolean, locale = 'en-US') {
  return grouped
    ? v.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : v.toFixed(decimals);
}

/**
 * Counts up from zero the first time it scrolls into view (expo ease) and tweens
 * smoothly between later value changes. Writes textContent directly — no re-renders.
 * The final value is always present in the DOM for assistive tech and no-JS crawlers.
 */
export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1.6,
  className,
  grouped = true,
  tabular = false,
  locale = 'en-US',
}: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const write = (v: number) => {
      node.textContent = `${prefix}${format(v, decimals, grouped, locale)}${suffix}`;
    };

    if (prefersReduced) {
      write(value);
      shown.current = value;
      return;
    }
    if (!inView) {
      if (shown.current === null) write(0);
      return;
    }

    const from = shown.current ?? 0;
    const controls = animate(from, value, {
      duration: shown.current === null ? duration : 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shown.current = v;
        write(v);
      },
    });
    return () => controls.stop();
  }, [value, inView, prefersReduced, prefix, suffix, decimals, duration, grouped, locale]);

  return (
    <span ref={ref} className={cn(tabular && 'tabular-nums', className)}>
      {`${prefix}${format(value, decimals, grouped, locale)}${suffix}`}
    </span>
  );
}
