import { useEffect, useState } from 'react';
import { Menu, Volume2, VolumeX, X, ArrowUpRight } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { cn } from '@/utils/cn';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSoundCue: () => void;
  onOpenBetaModal: (planId?: 'growth' | 'scale' | 'enterprise') => void;
}

const NAV_LINKS = [
  { label: 'Overview', href: '#problem-solution' },
  { label: 'Capabilities', href: '#features' },
  { label: 'Sandbox', href: '#sandbox' },
  { label: 'Verticals', href: '#verticals' },
  { label: 'Pipeline', href: '#pipeline' },
  { label: 'Pricing', href: '#pricing' },
];

export function Navbar({ soundEnabled, onToggleSound, onSoundCue, onOpenBetaModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 py-3.5 transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary Navigation"
          className={cn(
            'flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-6',
            scrolled ? 'glass-panel border-slate-700/50' : 'border border-transparent bg-void/40 backdrop-blur-md'
          )}
        >
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={() => onSoundCue()}
            className="group flex items-center gap-3 focus-visible:rounded-lg"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/70 bg-obsidian shadow-inner">
              <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
                <path
                  d="M44 19.5C44 16.46 41.54 14 38.5 14H24.5C19.81 14 16 17.81 16 22.5C16 27.19 19.81 31 24.5 31H39.5C44.19 31 48 34.81 48 39.5C48 44.19 44.19 48 39.5 48H25.5C22.46 48 20 45.54 20 42.5"
                  stroke="url(#nav-s-grad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="44" cy="19.5" r="4.5" fill="#3B82F6" />
                <circle cx="32" cy="31" r="4.5" fill="#14B8A6" />
                <circle cx="20" cy="42.5" r="4.5" fill="#F59E0B" />
                <defs>
                  <linearGradient id="nav-s-grad" x1="16" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#3B82F6" />
                    <stop offset="0.5" stopColor="#14B8A6" />
                    <stop offset="1" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="font-display text-base font-extrabold tracking-wider text-white">
                SANKET
              </span>
              <span className="font-mono text-[10px] tracking-widest text-teal-bright">
                OPERATIONAL BETA
              </span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => onSoundCue()}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-teal/25 bg-teal/5 px-3 py-1.5 xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-bright opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
              </span>
              <span className="font-mono text-[11px] text-teal-bright">7 STREAMS LIVE</span>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute UI interaction sounds' : 'Enable subtle UI sounds'}
              title={soundEnabled ? 'Mute UI Audio' : 'Enable Subtle UI Audio'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-obsidian/80 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-teal-bright" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <MagneticButton
              type="button"
              onSoundCue={onSoundCue}
              onClick={() => onOpenBetaModal('scale')}
              className="hidden px-4 py-2 text-xs sm:inline-flex"
              cursorTag="LAUNCH"
            >
              Request Beta Access
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-obsidian/90 text-slate-200 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="glass-panel mt-2 rounded-2xl p-5 lg:hidden">
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    onSoundCue();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBetaModal('scale');
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric to-teal px-4 py-3 text-sm font-semibold text-white"
              >
                Request Beta Access
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
