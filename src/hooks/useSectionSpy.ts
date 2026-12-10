import { useEffect, useRef } from 'react';

/**
 * Scroll-spy: reports the id of the section crossing the middle band of the viewport.
 *
 * Sections below the fold mount lazily (see `LazySection`): their id first lives on a
 * placeholder that is later swapped for the real element. Elements are therefore tracked
 * by identity and re-observed when an id moves to a new node; polling stops once every
 * id resolves to a real (non-placeholder) section.
 */
export function useSectionSpy(
  ids: readonly string[],
  onActive: (id: string) => void,
  rootMargin = '-45% 0px -45% 0px'
): void {
  const onActiveRef = useRef(onActive);
  onActiveRef.current = onActive;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) onActiveRef.current(hit.target.id);
      },
      { rootMargin, threshold: [0, 0.01] }
    );

    const tracked = new Map<string, Element>();
    const sync = () => {
      let settled = true;
      for (const id of ids) {
        const el = document.getElementById(id);
        const prev = tracked.get(id);
        if (el !== prev) {
          if (prev) io.unobserve(prev);
          if (el) {
            io.observe(el);
            tracked.set(id, el);
          } else {
            tracked.delete(id);
          }
        }
        if (!el || el.hasAttribute('data-lazy-placeholder')) settled = false;
      }
      return settled;
    };

    const timer = sync() ? 0 : window.setInterval(() => sync() && window.clearInterval(timer), 700);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [ids, rootMargin]);
}
