import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from '../components/Navbar';
import { IntroLoader } from '../components/IntroLoader';
import { ScrollProgressBar } from '../components/ScrollProgressBar';
import { InterestModal } from '../components/InterestModal';
import { DisclosureModal } from '../components/DisclosureModal';
import { HeroSection } from '../sections/HeroSection';
import { CryptoTicker } from '../sections/CryptoTicker';
import { PhilosophySection } from '../sections/PhilosophySection';
import { PillarsSection } from '../sections/PillarsSection';
import { TradingPathwaysSection } from '../sections/TradingPathwaysSection';
import { MembershipSection } from '../sections/MembershipSection';
import { VipSection } from '../sections/VipSection';
import { HowItWorksSection } from '../sections/HowItWorksSection';
import { PartnerNetworkSection } from '../sections/PartnerNetworkSection';
import { CommissionCalculatorSection } from '../sections/CommissionCalculatorSection';
import { NetworkDiagramSection } from '../sections/NetworkDiagramSection';
import { QuestsPreviewSection } from '../sections/QuestsPreviewSection';
import { LeadershipSection } from '../sections/LeadershipSection';
import { MiniAppShowcaseSection } from '../sections/MiniAppShowcaseSection';
import { SocialEcosystemSection } from '../sections/SocialEcosystemSection';
import { TransparencySection } from '../sections/TransparencySection';
import { FaqSection } from '../sections/FaqSection';
import { FinalCtaSection } from '../sections/FinalCtaSection';
import { Footer } from '../sections/Footer';
import { DisclosurePanel, PathwayId } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onNavigateApp: () => void;
  onNavigateVip?: () => void;
  onNavigateAdmin?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateApp,
  onNavigateVip,
  onNavigateAdmin,
}) => {
  const reducedMotion = useReducedMotion();
  const [selectedPathway, setSelectedPathway] = useState<PathwayId>('self-trade');
  const [interestModalOpen, setInterestModalOpen] = useState(false);
  const [interestTopic, setInterestTopic] = useState('quidproquo. Starter ($50)');
  const [activeDisclosure, setActiveDisclosure] = useState<DisclosurePanel['id'] | null>(
    null
  );

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, [reducedMotion]);

  const scrollToSection = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  const openInterestWithTopic = (topic: string) => {
    setInterestTopic(topic);
    setInterestModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#08191D] text-[#F5FAFA]">
      <IntroLoader />
      <ScrollProgressBar />
      <Navbar onNavigateApp={onNavigateApp} />

      <main>
        <HeroSection
          onExploreMembership={() => scrollToSection('#membership')}
          onBecomePartner={() => scrollToSection('#partners')}
        />
        <CryptoTicker />
        <PhilosophySection />
        <PillarsSection />
        <TradingPathwaysSection
          selectedPathway={selectedPathway}
          onSelectPathway={setSelectedPathway}
          onOpenInterest={openInterestWithTopic}
          onOpenVipSection={() => scrollToSection('#vip')}
        />
        <MembershipSection
          onRegisterInterest={() => openInterestWithTopic('quidproquo. Starter ($50)')}
        />
        <VipSection
          onOpenVipDashboard={() =>
            onNavigateVip ? onNavigateVip() : onNavigateApp()
          }
        />
        <HowItWorksSection />
        <PartnerNetworkSection />
        <CommissionCalculatorSection />
        <NetworkDiagramSection />
        <QuestsPreviewSection onLaunchApp={onNavigateApp} />
        <LeadershipSection />
        <MiniAppShowcaseSection onLaunchApp={onNavigateApp} />
        <SocialEcosystemSection />
        <TransparencySection />
        <FaqSection />
        <FinalCtaSection
          onExploreMembership={() => scrollToSection('#membership')}
          onLaunchApp={onNavigateApp}
        />
      </main>

      <Footer
        onOpenDisclosure={(id) => setActiveDisclosure(id)}
        onNavigateAdmin={onNavigateAdmin}
      />

      <InterestModal
        isOpen={interestModalOpen}
        initialTopic={interestTopic}
        onClose={() => setInterestModalOpen(false)}
      />

      <DisclosureModal
        activeId={activeDisclosure}
        onClose={() => setActiveDisclosure(null)}
      />
    </div>
  );
};
