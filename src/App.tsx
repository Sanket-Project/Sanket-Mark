import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Navbar } from '@/components/ui/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSolutionSection } from '@/components/sections/ProblemSolutionSection';
import { FeaturesBentoSection } from '@/components/sections/FeaturesBentoSection';
import { PipelineSection } from '@/components/sections/PipelineSection';
import { MetricsSection } from '@/components/sections/MetricsSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { PricingSection } from '@/components/sections/PricingSection';
import { Footer } from '@/components/sections/Footer';
import { BetaAccessModal } from '@/components/modals/BetaAccessModal';
import { LegalModal, type LegalDocId } from '@/components/modals/LegalModal';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSoundEngine } from '@/hooks/useSoundEngine';

const ForecastSandboxSection = lazy(() =>
  import('@/components/sections/ForecastSandboxSection').then((m) => ({
    default: m.ForecastSandboxSection,
  }))
);
const VerticalsSection = lazy(() =>
  import('@/components/sections/VerticalsSection').then((m) => ({
    default: m.VerticalsSection,
  }))
);

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const prefersReduced = useReducedMotion();
  const { enabled: soundEnabled, toggleSound, play } = useSoundEngine();

  const [betaModalOpen, setBetaModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'growth' | 'scale' | 'enterprise'>('scale');
  const [legalDoc, setLegalDoc] = useState<LegalDocId>(null);

  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!target) return;
      const id = target.getAttribute('href')?.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el, { offset: -20 });
      }
    };

    document.addEventListener('click', handleAnchorClick);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [prefersReduced]);

  const handleClickCue = useCallback(() => {
    play('click');
  }, [play]);

  const handleChimeCue = useCallback(() => {
    play('chime');
  }, [play]);

  const openBetaModal = useCallback(
    (planId: 'growth' | 'scale' | 'enterprise' = 'scale') => {
      play('click');
      setSelectedPlan(planId);
      setBetaModalOpen(true);
    },
    [play]
  );

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="noise-overlay" aria-hidden="true" />
      <CustomCursor />

      <div className="grid-bg relative min-h-screen bg-void text-slate-100">
        <Navbar
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onSoundCue={handleClickCue}
          onOpenBetaModal={openBetaModal}
        />

        <main id="main-content">
          <HeroSection onSoundCue={handleClickCue} onOpenBetaModal={openBetaModal} />
          <ProblemSolutionSection onSoundCue={handleClickCue} />
          <FeaturesBentoSection onSoundCue={handleClickCue} />
          <Suspense fallback={<div className="h-[640px]" aria-hidden="true" />}>
            <ForecastSandboxSection onSoundCue={handleClickCue} onChimeCue={handleChimeCue} />
            <VerticalsSection onSoundCue={handleClickCue} />
          </Suspense>
          <PipelineSection onSoundCue={handleClickCue} />
          <MetricsSection />
          <TestimonialsSection />
          <PricingSection onSoundCue={handleClickCue} onSelectPlan={openBetaModal} />
        </main>

        <Footer onSoundCue={handleClickCue} onOpenLegal={setLegalDoc} />
      </div>

      <BetaAccessModal
        open={betaModalOpen}
        selectedPlan={selectedPlan}
        onClose={() => setBetaModalOpen(false)}
        onSoundCue={handleClickCue}
      />

      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} />
    </MotionConfig>
  );
}
