import { useEffect, useState } from 'react';

export type DeviceTier = 'low' | 'mid' | 'high';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

/**
 * Coarse capability bucket used to scale WebGL work (particle counts, DPR, whether
 * to mount 3D at all). Starts at 'mid' on the server/first render and refines on mount.
 */
export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>('mid');

  useEffect(() => {
    const nav = navigator as NavigatorWithHints;
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4;
    const saveData = Boolean(nav.connection?.saveData);
    const slowNet = /(^|-)2g$/.test(nav.connection?.effectiveType ?? '');
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const narrow = window.innerWidth < 768;

    if (saveData || slowNet || cores <= 2 || memory <= 2) {
      setTier('low');
    } else if (coarse || narrow || cores <= 4 || memory <= 4) {
      setTier('mid');
    } else {
      setTier('high');
    }
  }, []);

  return tier;
}

/** True once the browser is idle (or after `timeout` ms) — used to defer heavy chunks. */
export function useIdleReady(timeout = 1800): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setReady(true), Math.min(timeout, 600));
    return () => window.clearTimeout(id);
  }, [timeout]);

  return ready;
}

/**
 * True after the visitor's first interaction (pointer move/press, touch, wheel, scroll or
 * key), or after `fallbackMs` for passive viewers. Used to keep the ~200 kB WebGL bundle
 * off the critical path: the static globe illustration shows first and the live 3D scene
 * takes over the moment someone engages with the page.
 */
export function useFirstInteraction(fallbackMs = 8000): boolean {
  const [engaged, setEngaged] = useState(false);

  useEffect(() => {
    if (engaged) return;
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;
    const engage = () => setEngaged(true);
    events.forEach((e) => window.addEventListener(e, engage, { once: true, passive: true }));
    const timer = window.setTimeout(engage, fallbackMs);
    return () => {
      events.forEach((e) => window.removeEventListener(e, engage));
      window.clearTimeout(timer);
    };
  }, [engaged, fallbackMs]);

  return engaged;
}
