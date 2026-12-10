import { type PointerEvent, type ReactNode, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/utils/cn';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Colour of the specular glow + spotlight border. */
  glowColor?: string;
  cursorTag?: string;
  /** Max tilt in degrees. */
  intensity?: number;
  as?: 'div' | 'article' | 'li';
}

const SPRING = { stiffness: 180, damping: 20, mass: 0.5 };

/**
 * 3D hover-tilt card with a cursor-following specular sheen and a spotlight border.
 * All tracking runs through motion values / CSS variables — zero React re-renders.
 */
export function TiltCard({
  children,
  className,
  glowColor = 'rgba(59, 130, 246, 0.18)',
  cursorTag = 'INSPECT',
  intensity = 7,
  as = 'div',
}: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, SPRING);
  const sry = useSpring(ry, SPRING);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glowOpacity = useSpring(0, { stiffness: 120, damping: 20 });
  const sheen = useMotionTemplate`radial-gradient(520px circle at ${gx}% ${gy}%, ${glowColor}, transparent 62%)`;

  const handleMove = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    gx.set(px * 100);
    gy.set(py * 100);
    glowOpacity.set(1);
    if (prefersReduced || e.pointerType !== 'mouse') return;
    rx.set((0.5 - py) * intensity);
    ry.set((px - 0.5) * intensity * 1.15);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
    glowOpacity.set(0);
  };

  const Tag = motion[as];

  return (
    <Tag
      ref={ref as never}
      data-cursor={cursorTag}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={
        prefersReduced
          ? ({ '--spot': glowColor.replace(/[\d.]+\)$/, '0.9)') } as never)
          : ({
              rotateX: srx,
              rotateY: sry,
              transformPerspective: 1100,
              '--spot': glowColor.replace(/[\d.]+\)$/, '0.9)'),
            } as never)
      }
      className={cn(
        'glass-card spotlight-border relative overflow-hidden rounded-3xl will-change-transform [transform-style:preserve-3d]',
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: sheen, opacity: glowOpacity }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  );
}
