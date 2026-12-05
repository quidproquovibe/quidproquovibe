import React from 'react';
import { motion } from 'motion/react';
import { Award, Layers, ShieldCheck, TrendingUp } from 'lucide-react';
import { PARTNER_FEATURES } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ICONS = [TrendingUp, Layers, Award, ShieldCheck];

const COMPLIANCE_GUARDRAILS = [
  'No mandatory membership purchase to become an affiliate',
  'No compensation solely for recruiting people',
  'No guaranteed passive income or fixed returns',
  'No payments for self-purchases or artificial qualification transactions',
];

export const PartnerNetworkSection: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="partners"
      className="py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
              THE QUIDPROQUO PARTNER NETWORK
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
              Grow beyond <span className="text-[#68C9CD]">trading.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-[#9DBABC] leading-relaxed">
              Build your network, develop your leadership skills and earn through genuine
              retail sales.
            </p>
          </div>
        </div>

        {/* Four Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {PARTNER_FEATURES.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <motion.article
                key={item.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl p-8 bg-[#102B30]/70 border border-[#29494D] hover:border-[#68C9CD]/70 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-11 h-11 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-center text-[#68C9CD]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono-tabular text-xs text-[#68C9CD]">
                      {item.highlight}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#F5FAFA] mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#9DBABC] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Clean Compliance Guardrail Strip */}
        <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/40 border border-[#29494D]">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#BDE9E7] mb-4">
            PARTNER PROGRAM STANDARDS
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMPLIANCE_GUARDRAILS.map((rule) => (
              <div
                key={rule}
                className="text-xs sm:text-sm text-[#9DBABC] leading-relaxed pt-3 border-t border-[#29494D]/80"
              >
                {rule}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
