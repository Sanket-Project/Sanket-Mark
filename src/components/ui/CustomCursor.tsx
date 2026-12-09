import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest<HTMLElement>('[data-cursor]');
      const interactiveEl = target?.closest('a, button, input, select, [role="tab"]');
      setCursorLabel(tagged?.dataset.cursor ?? null);
      setIsInteractive(Boolean(tagged || interactiveEl));
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => {
      mouseX = -100;
      mouseY = -100;
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReduced]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -ml-5 -mt-5 flex items-center justify-center transition-[width,height,margin,border-color,background-color] duration-200"
        style={{
          width: cursorLabel ? 76 : isInteractive ? 46 : 36,
          height: cursorLabel ? 32 : isInteractive ? 46 : 36,
          marginLeft: cursorLabel ? -38 : isInteractive ? -23 : -18,
          marginTop: cursorLabel ? -16 : isInteractive ? -23 : -18,
          borderRadius: 9999,
          border: `1px solid ${
            cursorLabel
              ? 'rgba(45, 212, 191, 0.7)'
              : isInteractive
                ? 'rgba(59, 130, 246, 0.65)'
                : 'rgba(148, 163, 184, 0.36)'
          }`,
          backgroundColor: cursorLabel
            ? 'rgba(10, 15, 24, 0.88)'
            : isInteractive
              ? 'rgba(59, 130, 246, 0.08)'
              : 'transparent',
          transform: 'translate3d(-100px, -100px, 0)',
          scale: isPressed ? '0.88' : '1',
        }}
      >
        {cursorLabel ? (
          <span className="font-mono text-[10px] font-medium tracking-widest text-teal-bright">
            {cursorLabel}
          </span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-teal-bright transition-opacity duration-150"
        style={{
          opacity: cursorLabel ? 0 : 1,
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      />
    </div>
  );
}
