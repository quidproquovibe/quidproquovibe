import React from 'react';
import { ArrowRight, ArrowUpRight, Send } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { MagneticButton } from '../components/MagneticButton';

interface FinalCtaSectionProps {
  onExploreMembership: () => void;
  onLaunchApp: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onExploreMembership,
  onLaunchApp,
}) => {
  return (
    <section className="relative py-28 sm:py-36 bg-[#08191D] overflow-hidden border-b border-[#29494D]">
      {/* Animated Aqua Atmospheric Waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-[780px] h-[780px] rounded-full border border-[#68C9CD]/15 animate-wave-slow" />
        <div className="absolute w-[560px] h-[560px] rounded-full border border-[#BDE9E7]/15" />
        <div className="absolute w-[520px] h-[320px] rounded-full bg-[#68C9CD]/12 blur-[130px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#68C9CD] mb-5">
          QUIDPROQUO. ECOSYSTEM
        </p>
        <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F5FAFA] mb-6">
          Your next chapter <span className="text-[#68C9CD]">starts here.</span>
        </h2>
        <p className="text-base sm:text-xl text-[#9DBABC] mb-10">
          Discover opportunities. Create value. Grow together.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            onClick={onExploreMembership}
            className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm sm:text-base hover:bg-[#BDE9E7] transition-colors"
          >
            <span>Explore Membership</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </MagneticButton>

          <button
            type="button"
            onClick={onLaunchApp}
            className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl border border-[#29494D] bg-[#102B30]/80 text-[#F5FAFA] font-medium text-sm sm:text-base hover:border-[#68C9CD] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Launch App</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <a
            href={SITE_CONFIG.social.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl border border-[#29494D] bg-transparent text-[#BDE9E7] font-medium text-sm sm:text-base hover:border-[#68C9CD] transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Join Telegram</span>
          </a>
        </div>
      </div>
    </section>
  );
};
