import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'style'
>;

interface MagneticButtonProps extends NativeButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  /** Label shown inside the morphing cursor while hovering. */
  cursorTag?: string;
  onSoundCue?: () => void;
  /** Magnetic pull strength (0–1). */
  strength?: number;
}

const SPRING = { stiffness: 220, damping: 18, mass: 0.4 };

/**
 * Magnetic CTA: the button body follows the pointer on a spring while its label moves
 * a little further (parallax), plus a ripple + gradient sheen on press.
 * Motion values bypass React renders, so tracking costs nothing per frame.
 */
export function MagneticButton({
  children,
  className,
  variant = 'primary',
  size = 'md',
  cursorTag = 'ACTIVATE',
  onSoundCue,
  onClick,
  strength = 0.32,
  ...props
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING);
  const y = useSpring(my, SPRING);
  const labelX = useTransform(x, (v) => v * 0.45);
  const labelY = useTransform(y, (v) => v * 0.45);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse' || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left - rect.width / 2) * strength);
    my.set((e.clientY - rect.top - rect.height / 2) * strength * 1.2);
  };

  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onSoundCue?.();
    if (!prefersReduced && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const sizePx = Math.max(rect.width, rect.height);
      const id = Date.now() + Math.random();
      setRipples((prev) => [
        ...prev.slice(-3),
        {
          id,
          x: e.clientX - rect.left - sizePx / 2,
          y: e.clientY - rect.top - sizePx / 2,
          size: sizePx,
        },
      ]);
      window.setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 650);
    }
    onClick?.(e);
  };

  const variantClasses =
    variant === 'primary'
      ? 'bg-gradient-to-r from-blue-600 via-blue-600 to-teal-600 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset,0_18px_40px_-14px_rgba(37,99,235,0.8)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.2)_inset,0_22px_50px_-12px_rgba(20,184,166,0.75)]'
      : variant === 'secondary'
        ? 'glass-card text-slate-100 hover:border-teal/50 hover:text-white'
        : 'bg-transparent text-slate-300 hover:text-white border border-slate-700/60 hover:border-slate-500';

  const sizeClasses =
    size === 'sm' ? 'px-4 py-2 text-xs' : size === 'lg' ? 'px-8 py-4 text-base' : 'px-6 py-3.5 text-sm';

  return (
    <motion.button
      ref={btnRef}
      data-cursor={cursorTag}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
      onClick={handleClick}
      style={prefersReduced ? undefined : { x, y }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={cn(
        'group relative inline-flex items-center justify-center overflow-hidden rounded-full font-semibold tracking-wide transition-[box-shadow,border-color,color] duration-300',
        sizeClasses,
        variantClasses,
        className
      )}
      {...props}
    >
      {/* Sheen sweep on hover */}
      {variant === 'primary' ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out-expo group-hover:translate-x-full"
        />
      ) : null}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="ripple-wave"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
      <motion.span
        className="relative z-10 inline-flex items-center gap-2.5"
        style={prefersReduced ? undefined : { x: labelX, y: labelY }}
      >
        {children}
      </motion.span>
    </motion.button>
  );
}
