import { useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/utils/cn';
import { useSectionSpy } from '@/hooks/useSectionSpy';

export const SECTION_INDEX = [
  { id: 'hero', label: 'Intro' },
  { id: 'problem-solution', label: 'Chaos → Clarity' },
  { id: 'features', label: 'Platform' },
  { id: 'sandbox', label: 'Forecast Lab' },
  { id: 'verticals', label: 'Verticals' },
  { id: 'pipeline', label: 'How it works' },
  { id: 'metrics', label: 'Benchmarks' },
  { id: 'testimonials', label: 'Outcomes' },
  { id: 'pricing', label: 'Pricing' },
] as const;

const SECTION_IDS = SECTION_INDEX.map((s) => s.id);

/**
 * Global scroll telemetry: a gradient progress hairline pinned to the top edge and a
 * desktop section rail (01–09) that tracks the section in view and doubles as nav.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const [active, setActive] = useState<string>('hero');

  useSectionSpy(SECTION_IDS, setActive);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-sanket-line"
        style={{ scaleX }}
      />

      <nav
        aria-label="Section progress"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 2xl:flex"
      >
        {SECTION_INDEX.map((s, i) => {
          const isActive = s.id === active;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={isActive ? 'true' : undefined}
              data-cursor={s.label.toUpperCase()}
              className="group flex items-center justify-end gap-3"
            >
              <span
                className={cn(
                  'font-mono text-[10px] tracking-[0.2em] transition-all duration-500',
                  isActive
                    ? 'translate-x-0 text-teal-bright opacity-100'
                    : 'translate-x-2 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                )}
              >
                {String(i + 1).padStart(2, '0')} {s.label}
              </span>
              <span
                className={cn(
                  'block h-px transition-all duration-500 ease-out-expo',
                  isActive ? 'w-8 bg-teal-bright' : 'w-4 bg-slate-600 group-hover:w-6 group-hover:bg-slate-300'
                )}
              />
            </a>
          );
        })}
      </nav>
    </>
  );
}
