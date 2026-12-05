import React, { useState } from 'react';
import { ArrowRight, Check, Crown, Lock } from 'lucide-react';
import { TRADING_PATHWAYS } from '../data/content';
import { PathwayId } from '../types';
import { TiltCard } from '../components/TiltCard';

interface TradingPathwaysSectionProps {
  selectedPathway: PathwayId;
  onSelectPathway: (id: PathwayId) => void;
  onOpenInterest: (topic: string) => void;
  onOpenVipSection?: () => void;
}

export const TradingPathwaysSection: React.FC<TradingPathwaysSectionProps> = ({
  selectedPathway,
  onSelectPathway,
  onOpenInterest,
  onOpenVipSection,
}) => {
  const [hoveredCard, setHoveredCard] = useState<PathwayId | null>(null);

  return (
    <section
      id="trading"
      className="py-24 sm:py-32 bg-gradient-to-b from-[#08191D] via-[#102B30]/45 to-[#08191D] border-t border-[#29494D]/60"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
              TRADING PATHWAYS
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
              Your account. <span className="text-[#68C9CD]">Your choice.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#9DBABC] max-w-md">
            Start independently with full execution control, follow updates on Managed
            Trading, or apply for the private VIP Reserve tier.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {TRADING_PATHWAYS.map((pathway) => {
            const isSelected = selectedPathway === pathway.id;
            const isHovered = hoveredCard === pathway.id;
            const isVip = pathway.id === 'vip';

            const cardClass = isVip
              ? isSelected
                ? 'bg-gradient-to-b from-[#0E1E22] via-[#071215] to-[#060E10] border-2 border-[#E6C67A] shadow-[0_24px_60px_rgba(230,198,122,0.12)]'
                : 'bg-gradient-to-b from-[#0C1A1E] via-[#071215] to-[#060E10] border border-[#E6C67A]/40 hover:border-[#E6C67A]/80'
              : isSelected
              ? 'bg-[#102B30] border-2 border-[#68C9CD]'
              : 'bg-[#102B30]/65 border border-[#29494D] hover:border-[#68C9CD]/60';

            return (
              <TiltCard
                key={pathway.id}
                maxTilt={4}
                className={`rounded-3xl transition-colors duration-200 ${cardClass}`}
              >
                <div
                  onMouseEnter={() => setHoveredCard(pathway.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onClick={() => onSelectPathway(pathway.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPathway(pathway.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`p-7 sm:p-8 h-full flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-3xl ${
                    isVip
                      ? 'focus-visible:ring-[#E6C67A]'
                      : 'focus-visible:ring-[#68C9CD]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 text-xs mb-6">
                      <span
                        className={`font-medium ${
                          isVip ? 'text-[#D6C391]' : 'text-[#9DBABC]'
                        }`}
                      >
                        {pathway.audience}
                      </span>
                      <span
                        className={`font-mono-tabular font-medium shrink-0 text-right ${
                          isVip
                            ? 'text-[#E6C67A]'
                            : pathway.disabled
                            ? 'text-[#9DBABC]'
                            : 'text-[#68C9CD]'
                        }`}
                      >
                        {pathway.statusNote ?? 'Active Pathway'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 mb-4">
                      {isVip && (
                        <Crown
                          className="w-6 h-6 text-[#E6C67A] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <h3
                        className={`font-display text-3xl font-bold ${
                          isVip ? 'text-[#FAF7F0]' : 'text-[#F5FAFA]'
                        }`}
                      >
                        {pathway.title}
                      </h3>
                    </div>

                    <p
                      className={`text-sm leading-relaxed mb-7 ${
                        isVip ? 'text-[#D6C391]/90' : 'text-[#9DBABC]'
                      }`}
                    >
                      {pathway.summary}
                    </p>

                    <ul className="space-y-3 mb-9">
                      {pathway.features.map((feature) => (
                        <li
                          key={feature}
                          className={`flex items-start gap-3 text-sm ${
                            isVip ? 'text-[#FAF7F0]/95' : 'text-[#F5FAFA]/95'
                          }`}
                        >
                          <span
                            className={`mt-1 shrink-0 ${
                              isVip ? 'text-[#E6C67A]' : 'text-[#68C9CD]'
                            }`}
                          >
                            {pathway.disabled ? (
                              <Lock
                                className="w-4 h-4 text-[#9DBABC]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Check className="w-4 h-4" aria-hidden="true" />
                            )}
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    {pathway.disabled && (
                      <p className="text-xs text-[#9DBABC] mb-4 leading-relaxed">
                        Managed trading is not open for deposits or account management and
                        does not imply third-party authorization or guaranteed monthly income.
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPathway(pathway.id);
                        if (isVip && onOpenVipSection) {
                          onOpenVipSection();
                        } else {
                          onOpenInterest(pathway.title);
                        }
                      }}
                      className={`w-full min-h-[48px] px-6 py-3.5 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 ${
                        isVip
                          ? 'bg-[#E6C67A] text-[#081316] hover:bg-[#F3DC9B]'
                          : pathway.disabled
                          ? 'bg-[#08191D] border border-[#29494D] text-[#BDE9E7] hover:border-[#68C9CD]'
                          : 'bg-[#68C9CD] text-[#08191D] hover:bg-[#BDE9E7]'
                      }`}
                    >
                      <span>{pathway.ctaLabel}</span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform duration-150 ${
                          isHovered ? 'translate-x-0.5' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
