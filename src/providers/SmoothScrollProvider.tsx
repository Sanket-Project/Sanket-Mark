import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface SmoothScrollApi {
  /**
   * Smoothly scroll to an element id, element or y-offset (native scroll under reduced
   * motion). `focus` moves keyboard focus to the destination once it is reached.
   */
  scrollTo: (target: string | number | HTMLElement, opts?: { offset?: number; focus?: boolean }) => void;
  /** Freeze page scrolling (e.g. while a modal is open). Ref-counted. */
  lock: () => void;
  /** Release a previous lock(). */
  unlock: () => void;
  /** The live Lenis instance (null under reduced motion) — e.g. to sync GSAP ScrollTrigger. */
  getLenis: () => Lenis | null;
}

/** Fired before scrolling past unloaded `LazySection`s so they mount immediately. */
export const MOUNT_LAZY_EVENT = 'sanket:mount-lazy';

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

/**
 * Owns the single Lenis instance (smooth scrolling, scroll locking, anchor routing).
 * With prefers-reduced-motion the page uses plain native scrolling.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const lockCount = useRef(0);
  const pendingScroll = useRef<(() => void) | null>(null);
  const scrollToRef = useRef<SmoothScrollApi['scrollTo']>(() => undefined);

  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      // Lenis runs its own rAF loop, so GSAP stays out of the entry bundle; the pinned
      // pipeline section (lazy) subscribes ScrollTrigger to Lenis when it mounts.
      autoRaf: true,
    });
    lenisRef.current = lenis;

    if (lockCount.current > 0) lenis.stop();

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  const scrollTo = useCallback<SmoothScrollApi['scrollTo']>(
    (target, opts) => {
      // Scrolling is frozen while an overlay holds a lock (Lenis drops scrollTo calls while
      // stopped). Queue the request and run it on release — e.g. a mobile-menu link
      // closes the menu and its anchor scroll fires in the same click.
      if (lockCount.current > 0) {
        pendingScroll.current = () => scrollToRef.current(target, opts);
        return;
      }
      const offset = opts?.offset ?? -16;
      // Re-resolve on every pass: a lazy placeholder may have been swapped for the real
      // section (same id) while we were scrolling.
      const resolve = (): HTMLElement | null => {
        if (typeof target === 'number') return null;
        if (typeof target === 'string') return document.getElementById(target.replace(/^#/, ''));
        if (target.isConnected) return target;
        return target.id ? document.getElementById(target.id) : null;
      };
      const destinationY = () => {
        const el = resolve();
        if (typeof target === 'number') return target;
        return el ? el.getBoundingClientRect().top + window.scrollY + offset : 0;
      };

      // Lazy sections above the destination are still placeholders (their real height is
      // unknown until their chunk lands), so the target keeps moving while they mount.
      const pendingAbove = () => {
        const y = destinationY();
        return Array.from(document.querySelectorAll<HTMLElement>('[data-lazy-placeholder]')).some(
          (p) => p.getBoundingClientRect().top + window.scrollY < y
        );
      };
      const destY = destinationY();
      if (pendingAbove()) window.dispatchEvent(new Event(MOUNT_LAZY_EVENT));

      const finish = () => {
        if (!opts?.focus) return;
        const el = resolve();
        if (!el) return;
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      };

      // Keep re-targeting until the destination is stable (no placeholders left above it
      // and we're within a few px), bounded by a time budget. A user scroll interrupts the
      // programmatic scroll, onComplete never fires, and the loop simply ends.
      const deadline = performance.now() + 5000;
      const settled = () => Math.abs(destinationY() - window.scrollY) <= 6 && !pendingAbove();

      const lenis = lenisRef.current;
      if (lenis) {
        const run = (attempt: number) => {
          lenis.scrollTo(destinationY(), {
            duration: attempt === 0 ? 1.4 : 0.5,
            onComplete: () => {
              if (settled() || performance.now() > deadline) finish();
              else window.setTimeout(() => run(attempt + 1), 80);
            },
          });
        };
        run(0);
        return;
      }

      const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';
      window.scrollTo({ top: destY, behavior });
      const check = () => {
        if (settled() || performance.now() > deadline) return finish();
        window.scrollTo({ top: destinationY(), behavior: 'auto' });
        window.setTimeout(check, 250);
      };
      window.setTimeout(check, prefersReduced ? 300 : 1000);
    },
    [prefersReduced]
  );
  scrollToRef.current = scrollTo;

  const lock = useCallback(() => {
    lockCount.current += 1;
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const unlock = useCallback(() => {
    lockCount.current = Math.max(0, lockCount.current - 1);
    if (lockCount.current === 0) {
      lenisRef.current?.start();
      document.documentElement.style.overflow = '';
      const queued = pendingScroll.current;
      pendingScroll.current = null;
      // Next frame: let the overlay's exit commit (and restore focus) before we move.
      if (queued) requestAnimationFrame(queued);
    }
  }, []);

  // Route every in-page anchor (#id) through the smooth scroller and move focus
  // to the destination so keyboard and screen-reader users land in the right place.
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute('href')?.slice(1);
      if (!id) return;
      if (!document.getElementById(id)) return;
      e.preventDefault();
      scrollTo(id, { focus: true });
      history.replaceState(null, '', `#${id}`);
    };
    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [scrollTo]);

  const getLenis = useCallback(() => lenisRef.current, []);
  const api = useMemo(() => ({ scrollTo, lock, unlock, getLenis }), [scrollTo, lock, unlock, getLenis]);

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollApi {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error('useSmoothScroll must be used inside <SmoothScrollProvider>');
  return ctx;
}
