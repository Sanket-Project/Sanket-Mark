import { type ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { MOUNT_LAZY_EVENT } from '@/providers/SmoothScrollProvider';

interface LazySectionProps {
  /** id of the section this stands in for — anchors and the nav keep working before it loads. */
  id?: string;
  /** Reserved height while the section is pending, to keep scroll positions stable. */
  minHeight: string;
  /** How far ahead of the viewport to start loading. */
  rootMargin?: string;
  children: ReactNode;
}

/**
 * Renders a height-reserving placeholder until the visitor scrolls near it, then mounts
 * the (usually `React.lazy`) section. Keeps heavy chunks — Recharts, the pinned GSAP
 * pipeline, the WebGL helix — off the critical path entirely instead of fetching them
 * on first render.
 */
export function LazySection({ id, minHeight, rootMargin = '1200px 0px', children }: LazySectionProps) {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (show) return;
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    // Programmatic scrolls past this point (nav links, CTAs) ask every pending section
    // to mount up-front so the destination's position is final when we arrive.
    const mountNow = () => setShow(true);
    window.addEventListener(MOUNT_LAZY_EVENT, mountNow);
    window.addEventListener('hashchange', mountNow);
    return () => {
      io.disconnect();
      window.removeEventListener(MOUNT_LAZY_EVENT, mountNow);
      window.removeEventListener('hashchange', mountNow);
    };
  }, [show, rootMargin]);

  // The id stays on the stand-in (also while the chunk downloads) so anchors resolve.
  const standIn = (
    <div ref={show ? undefined : ref} id={id} data-lazy-placeholder="" aria-hidden="true" style={{ minHeight }} />
  );

  if (!show) return standIn;
  return <Suspense fallback={standIn}>{children}</Suspense>;
}
