import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/providers/SmoothScrollProvider';
import { SanketMark } from './SanketMark';

const STATUS = [
  'Ingesting 7 external signal streams',
  'Encoding 768-dim SKU vectors',
  'Calibrating conformal P10 / P90',
  'Network online',
];

const SESSION_KEY = 'sanket:intro-played';
const DURATION_MS = 1250;

/**
 * Intro sequence: a 0→100 telemetry counter and progress rule, then a curtain wipe that
 * hands off to the hero's kinetic headline. Plays once per session, is skipped entirely
 * for reduced-motion users, and never blocks content (the page renders beneath it).
 */
export function Preloader({ onComplete }: { onComplete: () => void }) {
  const prefersReduced = useReducedMotion();
  const { lock, unlock } = useSmoothScroll();
  const [visible, setVisible] = useState(true);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [statusIdx, setStatusIdx] = useState(0);
  const completed = useRef(false);

  // Decide once (StrictMode-safe) whether this session already saw the intro.
  const [alreadyPlayed] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // The component stays mounted after the intro, so the scroll lock must be released
    // when the intro finishes, not only on effect cleanup.
    let locked = false;
    const release = () => {
      if (!locked) return;
      locked = false;
      unlock();
    };
    const finish = () => {
      release();
      if (completed.current) return;
      completed.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* storage unavailable (private mode) */
      }
      setVisible(false);
      onComplete();
    };

    if (prefersReduced || alreadyPlayed) {
      finish();
      return;
    }

    lock();
    locked = true;
    const start = performance.now();
    let raf = 0;
    let doneTimer = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      // ease-in-out with a little "hesitation" around 70% for a data-loading feel
      const eased = t < 0.7 ? 0.82 * (1 - Math.pow(1 - t / 0.7, 3)) : 0.82 + 0.18 * ((t - 0.7) / 0.3);
      const pct = Math.round(eased * 100);
      if (counterRef.current) counterRef.current.textContent = pct.toString().padStart(3, '0');
      if (barRef.current) barRef.current.style.transform = `scaleX(${eased})`;
      setStatusIdx(Math.min(STATUS.length - 1, Math.floor(eased * STATUS.length)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else doneTimer = window.setTimeout(finish, 120);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(doneTimer);
      release();
    };
  }, [prefersReduced, alreadyPlayed, lock, unlock, onComplete]);

  return (
    <AnimatePresence>
      {visible && !prefersReduced && !alreadyPlayed ? (
        <motion.div
          key="preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading SANKET experience"
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-void px-6 py-8 sm:px-12 sm:py-10"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.24em] text-slate-400">
            <span>Sanket // Predictive Supply Chain</span>
            <span className="hidden sm:inline">Operational Beta</span>
          </div>

          <div className="flex flex-col items-center gap-6">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <SanketMark className="h-16 w-16 sm:h-20 sm:w-20" />
            </motion.div>
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                className="font-display text-3xl font-bold tracking-[0.3em] text-white sm:text-5xl"
              >
                SANKET
              </motion.p>
            </div>
          </div>

          <div>
            <span
              ref={counterRef}
              className="block font-display text-6xl font-extralight leading-none text-white sm:text-8xl"
            >
              000
            </span>
            <div className="mt-5 h-px w-full bg-slate-800">
              <div
                ref={barRef}
                className="h-px w-full origin-left bg-sanket-line"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
            {/* Fixed single-line slot: changing status copy must never reflow the layout. */}
            <p className="mt-3 h-4 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[11px] uppercase leading-4 tracking-[0.2em] text-teal-bright">
              {STATUS[statusIdx]}
              <span className="ml-1 animate-blink-caret">_</span>
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
