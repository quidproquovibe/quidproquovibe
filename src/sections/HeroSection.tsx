import React, { Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { MagneticButton } from '../components/MagneticButton';
import { useReducedMotion } from '../hooks/useReducedMotion';

const HeroScene3D = lazy(() =>
  import('../components/HeroScene3D').then((m) => ({ default: m.HeroScene3D }))
);

interface HeroSectionProps {
  onExploreMembership: () => void;
  onBecomePartner: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMembership,
  onBecomePartner,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] pt-28 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-[#08191D]"
    >
      {/* Subtle atmospheric lighting backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-[#68C9CD]/10 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-[520px] h-[420px] rounded-full bg-[#102B30]/70 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col items-start">
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-6"
          >
            THE NEXT GENERATION OF OPPORTUNITY
          </motion.p>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-5xl sm:text-6xl xl:text-[76px] font-bold tracking-tight leading-[1.03] text-[#F5FAFA] mb-6"
          >
            Your opportunity.
            <br />
            <span className="text-[#68C9CD]">Your way.</span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg text-[#9DBABC] leading-relaxed max-w-xl mb-10"
          >
            Access prop trading opportunities, develop your skills and grow through a
            connected community.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={onExploreMembership}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm sm:text-base hover:bg-[#BDE9E7] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDE9E7]"
            >
              <span>Explore Membership</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>

            <button
              type="button"
              onClick={onBecomePartner}
              className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl border border-[#29494D] bg-[#102B30]/60 text-[#F5FAFA] font-medium text-sm sm:text-base hover:border-[#68C9CD] hover:text-[#BDE9E7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68C9CD]"
            >
              <span>Become a Partner</span>
            </button>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.36 }}
            className="mt-12 pt-8 border-t border-[#29494D]/80 w-full max-w-lg flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#9DBABC]"
          >
            <span className="font-medium text-[#F5FAFA]">Trade. Earn. Lead.</span>
            <span aria-hidden="true">·</span>
            <span>One ecosystem. Multiple opportunities.</span>
            <span aria-hidden="true">·</span>
            <span>Value for value.</span>
          </motion.div>
        </div>

        {/* Right Interactive 3D Visual */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 relative h-[360px] sm:h-[460px] lg:h-[560px] flex items-center justify-center"
        >
          <Suspense
            fallback={
              <div className="w-64 h-64 rounded-full border border-[#29494D] bg-[#102B30]/40 flex items-center justify-center text-xs text-[#9DBABC]">
                Loading 3D scene
              </div>
            }
          >
            <HeroScene3D />
          </Suspense>
        </motion.div>
      </div>
    </section>
  );
};
