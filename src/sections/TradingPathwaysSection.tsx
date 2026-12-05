import React, { useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { TRADING_PATHWAYS } from '../data/content';
import { PathwayId } from '../types';
import { TiltCard } from '../components/TiltCard';

interface TradingPathwaysSectionProps {
  selectedPathway: PathwayId;
  onSelectPathway: (id: PathwayId) => void;
  onOpenInterest: (topic: string) => void;
}

export const TradingPathwaysSection: React.FC<TradingPathwaysSectionProps> = ({
  selectedPathway,
  onSelectPathway,
  onOpenInterest,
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
            Start independently with full execution control, or review our upcoming managed
            trading pathway once formal provider authorization is complete.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {TRADING_PATHWAYS.map((pathway) => {
            const isSelected = selectedPathway === pathway.id;
            const isHovered = hoveredCard === pathway.id;

            return (
              <TiltCard
                key={pathway.id}
                maxTilt={4}
                className={`rounded-3xl transition-colors duration-200 ${
                  isSelected
                    ? 'bg-[#102B30] border-2 border-[#68C9CD]'
                    : 'bg-[#102B30]/65 border border-[#29494D] hover:border-[#68C9CD]/60'
                }`}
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
                  className="p-8 sm:p-10 h-full flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68C9CD] rounded-3xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs mb-6">
                      <span className="font-medium text-[#9DBABC]">
                        {pathway.audience}
                      </span>
                      <span
                        className={`font-mono-tabular font-medium ${
                          pathway.disabled ? 'text-[#9DBABC]' : 'text-[#68C9CD]'
                        }`}
                      >
                        {pathway.statusNote ?? 'Active Pathway'}
                      </span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#F5FAFA] mb-4">
                      {pathway.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#9DBABC] leading-relaxed mb-8">
                      {pathway.summary}
                    </p>

                    <ul className="space-y-3.5 mb-10">
                      {pathway.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-3 text-sm sm:text-base text-[#F5FAFA]/95"
                        >
                          <span className="mt-1 shrink-0 text-[#68C9CD]">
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
                        onOpenInterest(pathway.title);
                      }}
                      className={`w-full min-h-[48px] px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 ${
                        pathway.disabled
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
