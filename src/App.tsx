import { type ComponentType, lazy, memo, Suspense, useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { LazySection } from '@/components/ui/LazySection';
import { Navbar } from '@/components/ui/Navbar';
import { Preloader } from '@/components/ui/Preloader';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSolutionSection as ProblemSolutionSectionBase } from '@/components/sections/ProblemSolutionSection';
import type { LegalDocId } from '@/components/modals/LegalModal';
import { useSoundEngine } from '@/hooks/useSoundEngine';
import type { PlanId, PlanSelection } from '@/data/sanketData';

/**
 * Code-split a named export and memoise it. Every section except the hero ignores
 * `introDone`, and all callbacks passed down are stable, so memo keeps the intro hand-off
 * from re-rendering the whole page.
 */
function lazySection<P extends object>(load: () => Promise<ComponentType<P>>) {
  return memo(lazy(() => load().then((component) => ({ default: component }))));
}

/* Above the fold: shipped in the entry chunk. */
const ProblemSolutionSection = memo(ProblemSolutionSectionBase);

/* Below the fold: each section is its own chunk, fetched and rendered only as the
 * visitor approaches it (LazySection). This keeps Recharts, GSAP, the WebGL helix and
 * most of the DOM off the critical path. */
const FeaturesBentoSection = lazySection(() =>
  import('@/components/sections/FeaturesBentoSection').then((m) => m.FeaturesBentoSection)
);
const ForecastSandboxSection = lazySection(() =>
  import('@/components/sections/ForecastSandboxSection').then((m) => m.ForecastSandboxSection)
);
const VerticalsSection = lazySection(() =>
  import('@/components/sections/VerticalsSection').then((m) => m.VerticalsSection)
);
const PipelineSection = lazySection(() =>
  import('@/components/sections/PipelineSection').then((m) => m.PipelineSection)
);
const MetricsSection = lazySection(() => import('@/components/sections/MetricsSection').then((m) => m.MetricsSection));
const TestimonialsSection = lazySection(() =>
  import('@/components/sections/TestimonialsSection').then((m) => m.TestimonialsSection)
);
const PricingSection = lazySection(() => import('@/components/sections/PricingSection').then((m) => m.PricingSection));
const Footer = lazySection(() => import('@/components/sections/Footer').then((m) => m.Footer));

/* Dialogs load on first open. */
const BetaAccessModal = lazy(() =>
  import('@/components/modals/BetaAccessModal').then((m) => ({ default: m.BetaAccessModal }))
);
const LegalModal = lazy(() => import('@/components/modals/LegalModal').then((m) => ({ default: m.LegalModal })));

function Experience() {
  const { enabled: soundEnabled, toggleSound, play } = useSoundEngine();
  const [introDone, setIntroDone] = useState(false);
  const [betaModalOpen, setBetaModalOpen] = useState(false);
  const [betaModalMounted, setBetaModalMounted] = useState(false);
  const [checkout, setCheckout] = useState<PlanSelection>({ plan: 'scale', annual: true, currency: 'USD' });
  const [legalDoc, setLegalDoc] = useState<LegalDocId>(null);
  const [legalMounted, setLegalMounted] = useState(false);

  const handleIntroComplete = useCallback(() => setIntroDone(true), []);
  const clickCue = useCallback(() => play('click'), [play]);
  const chimeCue = useCallback(() => play('chime'), [play]);
  const hoverCue = useCallback(() => play('tick'), [play]);

  /** Generic CTAs (hero, nav, footer) open checkout on a plan with default billing. */
  const openBetaModal = useCallback(
    (plan: PlanId = 'scale') => {
      play('click');
      setCheckout((prev) => ({ ...prev, plan }));
      setBetaModalMounted(true);
      setBetaModalOpen(true);
    },
    [play]
  );
  /** Pricing cards carry the visitor's billing period and currency through to checkout. */
  const openCheckout = useCallback(
    (selection: PlanSelection) => {
      play('click');
      setCheckout(selection);
      setBetaModalMounted(true);
      setBetaModalOpen(true);
    },
    [play]
  );
  const requestCaseStudy = useCallback(() => openBetaModal('enterprise'), [openBetaModal]);
  const closeBetaModal = useCallback(() => setBetaModalOpen(false), []);
  const openLegal = useCallback((doc: Exclude<LegalDocId, null>) => {
    setLegalMounted(true);
    setLegalDoc(doc);
  }, []);
  const closeLegal = useCallback(() => setLegalDoc(null), []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Preloader onComplete={handleIntroComplete} />
      <ScrollProgress />
      <div className="noise-overlay" aria-hidden="true" />
      <CustomCursor />

      <div className="grid-bg relative min-h-screen bg-void text-slate-100">
        <Navbar
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onSoundCue={clickCue}
          onHoverCue={hoverCue}
          onOpenBetaModal={openBetaModal}
        />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          <HeroSection introDone={introDone} onSoundCue={clickCue} onOpenBetaModal={openBetaModal} />
          <ProblemSolutionSection onSoundCue={clickCue} />
          <LazySection id="features" minHeight="1600px">
            <FeaturesBentoSection onSoundCue={clickCue} />
          </LazySection>
          <LazySection id="sandbox" minHeight="1100px">
            <ForecastSandboxSection onSoundCue={clickCue} onChimeCue={chimeCue} />
          </LazySection>
          <LazySection id="verticals" minHeight="1000px">
            <VerticalsSection onSoundCue={clickCue} />
          </LazySection>
          <LazySection id="pipeline" minHeight="900px">
            <PipelineSection onSoundCue={clickCue} />
          </LazySection>
          <LazySection id="metrics" minHeight="1000px">
            <MetricsSection />
          </LazySection>
          <LazySection id="testimonials" minHeight="900px">
            <TestimonialsSection onSoundCue={clickCue} onRequestCaseStudy={requestCaseStudy} />
          </LazySection>
          <LazySection id="pricing" minHeight="1300px">
            <PricingSection onSoundCue={clickCue} onSelectPlan={openCheckout} />
          </LazySection>
        </main>

        <LazySection minHeight="900px">
          <Footer onSoundCue={clickCue} onOpenLegal={openLegal} onOpenBetaModal={openBetaModal} />
        </LazySection>
      </div>

      <Suspense fallback={null}>
        {betaModalMounted ? (
          <BetaAccessModal
            open={betaModalOpen}
            selection={checkout}
            onClose={closeBetaModal}
            onSoundCue={clickCue}
            onChimeCue={chimeCue}
          />
        ) : null}
        {legalMounted ? <LegalModal docId={legalDoc} onClose={closeLegal} /> : null}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <Experience />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
