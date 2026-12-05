import React, { useState } from 'react';
import { motion } from 'motion/react';
import { NETWORK_LEVELS } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const NetworkDiagramSection: React.FC = () => {
  const [activeLevel, setActiveLevel] = useState<number>(0);
  const reducedMotion = useReducedMotion();

  const currentNode = NETWORK_LEVELS[activeLevel] || NETWORK_LEVELS[0];

  return (
    <section className="py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
              UNILEVEL ATTRIBUTION STRUCTURE
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
              Transparent retail sales attribution.
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-mono-tabular text-[#BDE9E7]">
            Five-level attribution model · Indirect compensation pending activation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Network Visualization */}
          <div className="lg:col-span-7 rounded-3xl p-6 sm:p-10 bg-[#102B30]/60 border border-[#29494D] relative overflow-hidden">
            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ y: '-20%' }}
                animate={{ y: '115%' }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
                className="hidden sm:block pointer-events-none absolute left-10 top-0 w-[2px] h-28 bg-gradient-to-b from-transparent via-[#68C9CD] to-transparent opacity-60"
              />
            )}
            <div className="relative flex flex-col gap-5">
              {NETWORK_LEVELS.map((node, index) => {
                const isActive = activeLevel === index;
                const indentPx = index * 18;

                return (
                  <div key={node.id} className="relative flex items-center">
                    {/* Vertical & horizontal connector */}
                    {index > 0 && (
                      <div
                        aria-hidden="true"
                        style={{ width: `${Math.max(indentPx - 6, 12)}px` }}
                        className="hidden sm:block h-[1.5px] bg-gradient-to-r from-[#29494D] to-[#68C9CD]/70 mr-3 shrink-0"
                      />
                    )}

                    <motion.button
                      type="button"
                      onMouseEnter={() => setActiveLevel(index)}
                      onFocus={() => setActiveLevel(index)}
                      onClick={() => setActiveLevel(index)}
                      whileHover={reducedMotion ? undefined : { x: 4 }}
                      transition={{ duration: 0.16 }}
                      className={`w-full text-left px-5 py-4 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-4 ${
                        isActive
                          ? 'bg-[#08191D] border-[#68C9CD] shadow-[0_0_24px_rgba(104,201,205,0.14)]'
                          : 'bg-[#08191D]/60 border-[#29494D] hover:border-[#68C9CD]/60'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono-tabular text-xs font-semibold shrink-0 border ${
                            isActive
                              ? 'bg-[#68C9CD] text-[#08191D] border-[#68C9CD]'
                              : 'bg-[#102B30] text-[#BDE9E7] border-[#29494D]'
                          }`}
                        >
                          {index === 0 ? 'P0' : `L${index}`}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-base font-bold text-[#F5FAFA]">
                            {node.label}
                          </div>
                          <div className="text-xs text-[#9DBABC] truncate">{node.role}</div>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-mono-tabular shrink-0 ${
                          index === 0 ? 'text-[#68C9CD]' : 'text-[#9DBABC]'
                        }`}
                      >
                        {node.status}
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detail Inspector */}
          <div className="lg:col-span-5 rounded-3xl p-8 sm:p-10 bg-[#102B30]/80 border border-[#29494D]">
            <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#68C9CD] mb-3">
              {currentNode.level === 0 ? 'PRIMARY NODE' : `ATTRIBUTION TIER 0${currentNode.level}`}
            </p>
            <h3 className="font-display text-3xl font-bold text-[#F5FAFA] mb-2">
              {currentNode.label}
            </h3>
            <p className="text-sm font-medium text-[#BDE9E7] mb-6">{currentNode.role}</p>

            <p className="text-base text-[#9DBABC] leading-relaxed mb-8">
              {currentNode.description}
            </p>

            <div className="p-5 rounded-2xl bg-[#08191D] border border-[#29494D] space-y-2 text-xs text-[#9DBABC] leading-relaxed">
              <p className="font-semibold text-[#F5FAFA]">
                Retail-First Attribution Policy
              </p>
              <p>
                Attribution tracks genuine retail customer sales across up to five levels.
                Indirect multilevel compensation is inactive and pending final program
                approval, with zero recruitment-only payouts or guaranteed downline returns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
