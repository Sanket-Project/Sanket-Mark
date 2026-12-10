import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type CursorMode = 'default' | 'interactive' | 'label' | 'text' | 'hidden';

const INTERACTIVE = 'a, button, select, summary, label, [role="tab"], [role="slider"], [role="button"]';
const TEXT_FIELDS = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea';

/**
 * Morphing reticle cursor (fine pointers only).
 *  - default     : 8px dot + trailing ring
 *  - interactive : ring inflates into a difference-blended disc
 *  - label       : ring morphs into a pill showing `data-cursor` text
 *  - text        : collapses to an I-beam over text fields
 * The trailing ring squashes & stretches along its velocity vector.
 * All per-frame work writes transforms directly; React only re-renders on mode change.
 */
export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');
  const [pressed, setPressed] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<CursorMode>('default');
  modeRef.current = mode;

  useEffect(() => {
    if (prefersReduced || !window.matchMedia('(pointer: fine)').matches) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastTarget: Element | null = null;
    let raf = 0;

    const resolveMode = (target: Element | null) => {
      if (target === lastTarget) return;
      lastTarget = target;
      if (!target) {
        setMode('default');
        return;
      }
      if (target.closest(TEXT_FIELDS)) {
        setMode('text');
        return;
      }
      const tagged = target.closest<HTMLElement>('[data-cursor]');
      if (tagged?.dataset.cursor) {
        setLabel(tagged.dataset.cursor);
        setMode('label');
        return;
      }
      setMode(target.closest(INTERACTIVE) ? 'interactive' : 'default');
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      resolveMode(e.target as Element | null);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => {
      mouseX = -100;
      mouseY = -100;
      lastTarget = null;
      setMode('hidden');
    };
    const onEnter = () => setMode('default');

    const loop = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;
      // Pills and I-beams stay upright; only the round reticle stretches.
      const rigid = modeRef.current === 'label' || modeRef.current === 'text';
      const speed = rigid ? 0 : Math.min(Math.hypot(dx, dy) / 60, 0.45);
      const angle = rigid ? 0 : Math.atan2(dy, dx) * (180 / Math.PI);
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${angle}deg) scale(${1 + speed}, ${1 - speed * 0.6})`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [prefersReduced]);

  if (!enabled) return null;

  // Inner shape morphs via CSS transitions on size/radius; the outer wrapper is the
  // rAF-driven position, so the two never fight over `transform`.
  const isLabel = mode === 'label';
  const shape =
    mode === 'interactive'
      ? { w: 56, h: 56, r: 9999 }
      : isLabel
        ? { w: Math.max(84, label.length * 8.2 + 30), h: 34, r: 9999 }
        : mode === 'text'
          ? { w: 3, h: 26, r: 2 }
          : mode === 'hidden'
            ? { w: 0, h: 0, r: 9999 }
            : { w: 34, h: 34, r: 9999 };

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110]">
      <div ref={ringRef} className="fixed left-0 top-0 will-change-transform">
        <div
          className="flex items-center justify-center transition-[width,height,margin,border-radius,background-color,border-color,opacity] duration-300 ease-out-expo"
          style={{
            width: shape.w,
            height: shape.h,
            marginLeft: -shape.w / 2,
            marginTop: -shape.h / 2,
            borderRadius: shape.r,
            border: `1px solid ${
              isLabel
                ? 'rgba(45, 212, 191, 0.8)'
                : mode === 'interactive'
                  ? 'rgba(248, 250, 252, 0.9)'
                  : 'rgba(148, 163, 184, 0.45)'
            }`,
            backgroundColor: isLabel
              ? 'rgba(6, 10, 18, 0.92)'
              : mode === 'interactive'
                ? 'rgba(248, 250, 252, 1)'
                : mode === 'text'
                  ? 'rgba(45, 212, 191, 0.9)'
                  : 'transparent',
            mixBlendMode: mode === 'interactive' ? 'difference' : 'normal',
            transform: pressed ? 'scale(0.82)' : 'scale(1)',
            opacity: mode === 'hidden' ? 0 : 1,
          }}
        />
      </div>
      {/* Label rides with the dot (not the stretched ring) so it never distorts */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className="h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-bright transition-opacity duration-200"
          style={{ opacity: mode === 'default' ? 1 : 0 }}
        />
        {isLabel ? (
          <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] font-medium tracking-[0.2em] text-teal-bright">
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
