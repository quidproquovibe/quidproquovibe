import React from 'react';
import { motion } from 'motion/react';
import { CORE_PILLARS } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { TiltCard } from '../components/TiltCard';

const PillarVisual: React.FC<{ id: 'trade' | 'earn' | 'lead' }> = ({ id }) => {
  if (id === 'trade') {
    return (
      <svg viewBox="0 0 80 80" className="w-14 h-14" aria-hidden="true">
        <rect
          x="10"
          y="10"
          width="60"
          height="60"
          rx="16"
          fill="#08191D"
          stroke="#29494D"
          strokeWidth="1.5"
        />
        <path
          d="M22 50 L34 38 L44 44 L58 26"
          fill="none"
          stroke="#68C9CD"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="58" cy="26" r="3.5" fill="#BDE9E7" />
        <line x1="22" y1="56" x2="58" y2="56" stroke="#29494D" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === 'earn') {
    return (
      <svg viewBox="0 0 80 80" className="w-14 h-14" aria-hidden="true">
        <rect
          x="10"
          y="10"
          width="60"
          height="60"
          rx="16"
          fill="#08191D"
          stroke="#29494D"
          strokeWidth="1.5"
        />
        <circle cx="34" cy="40" r="12" fill="none" stroke="#68C9CD" strokeWidth="2.2" />
        <circle cx="46" cy="40" r="12" fill="none" stroke="#BDE9E7" strokeWidth="2.2" />
        <circle cx="40" cy="40" r="3" fill="#68C9CD" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="w-14 h-14" aria-hidden="true">
      <rect
        x="10"
        y="10"
        width="60"
        height="60"
        rx="16"
        fill="#08191D"
        stroke="#29494D"
        strokeWidth="1.5"
      />
      <polygon
        points="40,21 57,53 23,53"
        fill="none"
        stroke="#68C9CD"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="21" r="3.2" fill="#BDE9E7" />
      <circle cx="23" cy="53" r="3" fill="#68C9CD" />
      <circle cx="57" cy="53" r="3" fill="#68C9CD" />
    </svg>
  );
};

export const PillarsSection: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section className="py-24 sm:py-28 bg-[#08191D]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
            CORE ARCHITECTURE
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
            Trade. Earn. Lead.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CORE_PILLARS.map((pillar, index) => (
            <motion.div
              key={pillar.id}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <TiltCard className="group h-full rounded-2xl p-8 bg-[#102B30]/75 border border-[#29494D] hover:border-[#68C9CD]/70 transition-colors duration-200">
                <article className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <div className="group-hover:-translate-y-1 transition-transform duration-200">
                        <PillarVisual id={pillar.id} />
                      </div>
                      <span className="font-mono-tabular text-xs text-[#9DBABC]">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="text-xs font-medium tracking-wide text-[#68C9CD] mb-2">
                      {pillar.subtitle}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5FAFA] mb-4">
                      {pillar.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#9DBABC] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#29494D]/70 text-xs text-[#BDE9E7]">
                    {pillar.detail}
                  </div>
                </article>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
