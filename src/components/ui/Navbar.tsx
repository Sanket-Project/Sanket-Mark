import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUpRight, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { SanketMark } from './SanketMark';
import { useSmoothScroll } from '@/providers/SmoothScrollProvider';
import type { PlanId } from '@/data/sanketData';
import { cn } from '@/utils/cn';
import { useSectionSpy } from '@/hooks/useSectionSpy';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSoundCue: () => void;
  /** Very soft tick on link hover (only audible when UI sound is switched on). */
  onHoverCue?: () => void;
  onOpenBetaModal: (plan?: PlanId) => void;
}

const NAV_LINKS = [
  { label: 'Platform', id: 'features' },
  { label: 'Forecast Lab', id: 'sandbox' },
  { label: 'Verticals', id: 'verticals' },
  { label: 'How it works', id: 'pipeline' },
  { label: 'Pricing', id: 'pricing' },
] as const;

const SPY_IDS = ['hero', 'problem-solution', ...NAV_LINKS.map((l) => l.id), 'metrics', 'testimonials'];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Floating glass navigation. Hides while scrolling down and returns on scroll up,
 * tracks the section in view with a shared-layout pill, and opens a full-screen,
 * focus-trapped menu on small screens.
 */
export function Navbar({
  soundEnabled,
  onToggleSound,
  onSoundCue,
  onHoverCue,
  onOpenBetaModal,
}: NavbarProps) {
  const { scrollY } = useScroll();
  const { lock, unlock } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Direction-aware visibility; motion values avoid a React render per scroll tick.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 36);
    setHidden(y > 480 && y > prev + 4);
  });

  // Active section highlight.
  useSectionSpy(SPY_IDS, setActive, '-48% 0px -48% 0px');

  // Mobile menu: scroll lock, Escape, focus trap and focus return.
  useEffect(() => {
    if (!mobileOpen) return;
    lock();
    const toggle = toggleRef.current;
    const first = menuRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !menuRef.current) return;
      const focusables = [toggle, ...menuRef.current.querySelectorAll<HTMLElement>('a, button')].filter(
        Boolean,
      ) as HTMLElement[];
      const idx = focusables.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? idx - 1 : idx + 1;
      if (next < 0 || next >= focusables.length) {
        e.preventDefault();
        focusables[e.shiftKey ? focusables.length - 1 : 0].focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlock();
      toggle?.focus({ preventScroll: true });
    };
  }, [mobileOpen, lock, unlock]);

  // Close the overlay if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && setMobileOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 py-3"
        animate={{ y: hidden && !mobileOpen ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Primary"
            className={cn(
              'relative z-10 flex items-center justify-between rounded-full py-2 pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-4',
              scrolled || mobileOpen
                ? 'glass-panel glass-blur shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)]'
                : 'border border-transparent bg-transparent',
            )}
          >
            <a
              href="#hero"
              onClick={onSoundCue}
              className="group flex items-center gap-2.5 rounded-full pr-2"
              aria-label="SANKET — back to top"
              data-cursor="TOP"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-obsidian/80 transition-transform duration-500 group-hover:rotate-[-12deg]">
                <SanketMark className="h-5 w-5" />
              </span>
              <span className="font-display text-[15px] font-bold tracking-[0.18em] text-white">SANKET</span>
              <span className="hidden rounded-full border border-teal/30 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-teal-bright sm:inline">
                BETA
              </span>
            </a>

            {/* Desktop links */}
            <ul className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id} className="relative">
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.06]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <a
                      href={`#${item.id}`}
                      onClick={onSoundCue}
                      onMouseEnter={onHoverCue}
                      aria-current={isActive ? 'location' : undefined}
                      className={cn(
                        'relative block rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300',
                        isActive ? 'text-white' : 'text-slate-300 hover:text-white',
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-teal/25 bg-teal/5 px-3 py-1.5 xl:flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-bright opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-bright" />
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-teal-bright">
                  7 STREAMS LIVE
                </span>
              </span>

              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute interface sounds' : 'Turn on interface sounds'}
                title={soundEnabled ? 'Sound on' : 'Sound off'}
                data-cursor={soundEnabled ? 'MUTE' : 'SOUND'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-obsidian/70 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-teal-bright" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>

              <MagneticButton
                type="button"
                size="sm"
                onSoundCue={onSoundCue}
                onClick={() => onOpenBetaModal('scale')}
                className="hidden sm:inline-flex"
                cursorTag="LAUNCH"
              >
                Request access
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>

              <button
                ref={toggleRef}
                type="button"
                onClick={() => {
                  onSoundCue();
                  setMobileOpen((v) => !v);
                }}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-obsidian/80 text-slate-100 lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile overlay — a sibling of the header, since the header's transform would
          otherwise become the containing block for this fixed layer. */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            data-lenis-prevent
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-void/95 px-6 pb-10 pt-28 lg:hidden"
          >
            <div
              className="aurora pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-electric/25"
              aria-hidden="true"
            />
            <ul className="relative space-y-1">
              {NAV_LINKS.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.06, duration: 0.6, ease: EASE }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => {
                      onSoundCue();
                      setMobileOpen(false);
                    }}
                    className="flex items-baseline gap-4 border-b border-white/5 py-4 font-display text-3xl font-semibold text-white sm:text-4xl"
                  >
                    <span className="font-mono text-xs text-slate-400">0{i + 1}</span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="relative mt-auto pt-10"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBetaModal('scale');
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 px-5 py-4 text-sm font-semibold text-white"
              >
                Request beta access
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <p className="mt-4 text-center font-mono text-[10px] tracking-[0.16em] text-slate-400">
                PREDICT · OPTIMIZE · DELIVER
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
