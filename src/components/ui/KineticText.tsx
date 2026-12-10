import { type CSSProperties, useEffect, useMemo, useRef } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

interface SplitRevealProps {
  /** Plain text to animate. Rendered once for screen readers via aria-label. */
  text: string;
  id?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  /** Split granularity. Characters look great on short display lines, words on long ones. */
  by?: 'word' | 'char';
  delay?: number;
  stagger?: number;
  /** When provided, animation waits for this flag instead of scroll visibility. */
  play?: boolean;
  /** Extra classes per animated unit (e.g. gradient text). */
  unitClassName?: string;
  once?: boolean;
}

/**
 * Masked kinetic text reveal: each word/char rises from behind an overflow mask with a
 * slight skew. Accessible — the full string is exposed once via aria-label and the
 * split spans are aria-hidden. Respects prefers-reduced-motion (renders static text).
 */
export function SplitReveal({
  text,
  id,
  as: Tag = 'span',
  className,
  by = 'word',
  delay = 0,
  stagger,
  play,
  unitClassName,
  once = true,
}: SplitRevealProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, amount: 0.4 });
  const active = play ?? inView;

  const words = useMemo(() => text.split(' '), [text]);
  const step = stagger ?? (by === 'char' ? 0.028 : 0.06);

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: step, delayChildren: delay } },
  };
  const unit: Variants = {
    hidden: { y: '110%', rotate: 4, opacity: 0 },
    show: {
      y: '0%',
      rotate: 0,
      opacity: 1,
      transition: { duration: 0.9, ease: EASE_OUT_EXPO },
    },
  };

  if (prefersReduced) {
    return (
      <Tag ref={ref as never} id={id} className={className}>
        {text}
      </Tag>
    );
  }

  const MotionTag = motion[Tag];

  return (
    <MotionTag
      ref={ref as never}
      id={id}
      className={className}
      variants={container}
      initial="hidden"
      animate={active ? 'show' : 'hidden'}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`} aria-hidden="true" className="inline-block whitespace-nowrap">
          {by === 'char' ? (
            Array.from(word).map((ch, ci) => (
              <span key={ci} className="split-mask">
                <motion.span variants={unit} className={cn('split-unit', unitClassName)}>
                  {ch}
                </motion.span>
              </span>
            ))
          ) : (
            <span className="split-mask">
              <motion.span variants={unit} className={cn('split-unit', unitClassName)}>
                {word}
              </motion.span>
            </span>
          )}
          {wi < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </MotionTag>
  );
}

interface ProximityTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  /** Weight range for the variable font axis. */
  minWeight?: number;
  maxWeight?: number;
  /** Radius (px) of the cursor's influence. */
  radius?: number;
  /** Optional reveal gate (chars rise in once true). */
  play?: boolean;
  delay?: number;
  charClassName?: string;
  /** CSS gradient painted continuously across the glyphs (each char gets its slice). */
  gradient?: string;
}

/**
 * Variable-font proximity effect: every glyph's `wght` axis responds to cursor distance,
 * so the headline "breathes" toward the pointer. Runs in a single rAF loop writing
 * font-variation-settings directly (no React re-renders). Disabled for touch and
 * reduced-motion users, who get the static heavy weight.
 */
export function ProximityText({
  text,
  className,
  style,
  minWeight = 380,
  maxWeight = 900,
  radius = 220,
  play = true,
  delay = 0,
  charClassName,
  gradient,
}: ProximityTextProps) {
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const chars = useMemo(() => Array.from(text), [text]);

  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let mx = -9999;
    let my = -9999;
    let raf = 0;
    let running = false;
    const current = chars.map(() => maxWeight);

    const loop = () => {
      let settled = true;
      charRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(mx - cx, my - cy);
        const t = Math.max(0, 1 - d / radius);
        // Glyphs near the cursor thin out → a lens sweeping through heavy type.
        const target = maxWeight - (maxWeight - minWeight) * t * t;
        current[i] += (target - current[i]) * 0.18;
        if (Math.abs(target - current[i]) > 0.5) settled = false;
        el.style.fontVariationSettings = `'wght' ${current[i].toFixed(0)}`;
      });
      if (settled) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      kick();
    };
    const onLeave = () => {
      mx = -9999;
      my = -9999;
      kick();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [chars, maxWeight, minWeight, radius, prefersReduced]);

  // The rise-in is a plain CSS transition (compositor-driven transforms, staggered via a
  // custom property) rather than one JS animation per glyph — the headline animates in
  // without any main-thread work per frame.
  return (
    <span
      ref={rootRef}
      className={cn('kinetic-rise', className)}
      data-play={play || prefersReduced ? '' : undefined}
      style={style}
    >
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => (
        <span key={i} aria-hidden="true" className="split-mask">
          <span
            ref={(el) => {
              charRefs.current[i] = el;
            }}
            className={cn('split-unit kinetic-char', charClassName)}
            style={
              {
                '--rise-delay': `${(delay + i * 0.035).toFixed(3)}s`,
                fontVariationSettings: `'wght' ${maxWeight}`,
                ...(gradient
                  ? {
                      backgroundImage: gradient,
                      backgroundSize: `${chars.length * 100}% 100%`,
                      backgroundPosition: `${chars.length > 1 ? (i / (chars.length - 1)) * 100 : 0}% 0`,
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                    }
                  : null),
              } as CSSProperties
            }
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        </span>
      ))}
    </span>
  );
}
