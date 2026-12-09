import { type ButtonHTMLAttributes, type MouseEvent, type ReactNode, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  cursorTag?: string;
  onSoundCue?: () => void;
}

export function MagneticButton({
  children,
  className,
  variant = 'primary',
  cursorTag = 'ACTIVATE',
  onSoundCue,
  onClick,
  ...props
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    setOffset({ x: relX * 0.2, y: relY * 0.25 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onSoundCue?.();
    if (!prefersReduced && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    }
    onClick?.(e);
  };

  const variantClasses =
    variant === 'primary'
      ? 'bg-gradient-to-r from-blue-700 via-blue-600 to-teal-700 text-white shadow-[0_0_32px_-8px_rgba(37,99,235,0.85)] hover:shadow-[0_0_42px_-6px_rgba(20,184,166,0.9)] border border-white/20'
      : variant === 'secondary'
        ? 'glass-card text-slate-100 hover:border-teal/50 hover:text-white'
        : 'bg-transparent text-slate-300 hover:text-white border border-slate-700/60 hover:border-slate-500';

  return (
    <button
      ref={btnRef}
      data-cursor={cursorTag}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        transform: prefersReduced
          ? undefined
          : `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
      }}
      className={cn(
        'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold tracking-wide transition-all duration-200 active:scale-[0.98]',
        variantClasses,
        className
      )}
      {...props}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ripple-wave"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
